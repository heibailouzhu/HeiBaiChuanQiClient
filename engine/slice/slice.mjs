// 垂直切片:单图(D001)+单角色(body000_0)PixiJS 渲染页。
// 验证三件事:瓦片视口流式加载帧率、anchor 注册点对位、动作时钟播放。
// 资源不入仓:先跑 tools/make_slice_manifest.mjs 生成 manifest.json
// (默认同目录,可 ?manifest= 指定),assetBase 指向本地真实资源。
// 操作:WASD/方向键移动(跑,Shift 走),1-6 播 a/c/h/d/s/s1,空格开关 300 分身压测。
// 回放模式:?replay=zero|combat[&speed=帧/秒,默认20] 把脱敏抓包 fixture
// 经 EntityStore+applyServerMessage 折叠后按真实出生格渲染(石墓一层 D711,
// 须先用 make_slice_manifest 生成 D711 清单并 ?manifest= 指定)。
// live 模式:?live=1 显示登录面板, 浏览器 WS 接 GameSession 真实连接渲染
// (WASD/方向键移动, Shift 走, F 或点击锁最近怪, 1-6 放已学技能)。
// 账号/token 只在内存, 不进 URL/不落盘。0/13 下发 mapFile 后按图自动
// 切清单 manifest-<图小写>.json (同目录, ?manifestDir= 可改目录; 清单
// 须先用 make_slice_manifest 生成), 切失败保留当前图并在 HUD/状态栏警告。
// 皮肤覆盖层:?skin=mainbottom|achievement|achievedetail|mail|
// friend|team|guild|bag|warehouse|shop|role|title|strengthen|fashion|bless|circle|meridian|skill|ghost|soldiersoul|task|setting|chat|boss|privatedeals|rolepet|rule|tradeline|fuben|activitycopies|worship|rank|flyshoes|vip|cumulativeonline|donationrank|firstcharge|secondcharge|onlinerewards|secretland|autorevive|mapmax|mapmini|call|violent|bossbox|washredname|shabakrewards|npc|recharge|rechargerequest|forge|forgerecord|forgerecycle|forgerefining|forgeupstar|forgesynthesis|forgewin|baptismwin|recyclewin|tipsskilldesc|tipsmoney|tipsbuff|tipsdrop|tipslookrewards|tipssoldiersoul|tipsactor|tipsbossrefresh|tipsuseitem|tipsuseitem2|tipsgoodequip|tipsequipfashion|tipsinsuffresources|tipsequipcontrast|tipsstarlevel|tipsattritem|tipsequip|getprops|gaimitem|giftselect|giftshow|commondialog|commontarbtn|circletips|commonview|versionupdate|activitycommon|itemcell|barreddot|btn|mainbtn|miscbtn|viewframe|commoncontrol|rootskin|euidefault|createrole|inspire|changepowerful|gonggao|mainserverinfo|caution|guanzhi|zhuanzhi|shacheng|ghostauto|setupdropdown|teammainadd|crystalidentify|growway|timing|magicbossinfo|shopbatchbuy|dimensionboss|activitywelfare|onlinerewardstips|vipprivilege|roleexchange|roleequip|newring|halidom|ringicon|opentreasure|opensports|opengift|invest|sevenday|fubenrank|bagmisc|friendmisc|activitywar|wordformula|fourimages 加载对应 EXML 按绘制清单
// 1:1 渲染 Image/Label/Button 内联底图 (默认关, 不动现有 HUD/面板,
// skinName 引用皮肤经 assetBase 侧 skin-index.json 拉传递闭包展开,
// 索引缺失退回未展开并在状态栏显形, scale9Grid 按旧公式九切片;
// 主按钮 iconDisplay 按旧 MainBottomView.initUI 表运行时换图)。
// 配置包:默认 assetBase 下 resource_Publish/cfg/config.xml(zip 内
// config.json)异步加载(?config=<url> 覆盖,?config=off 关闭),成功后
// HUD 技能格补真实技能名/图标名,失败不崩页只在状态栏警告。
// 角色/装备面板:C 开关/Esc 关闭,属性行+16 槽位格子(真实图标同
// 背包),单击看详情,live 双击脱下、进图自动请求装备 7/3;背包
// 装备页签双击改为穿戴 7/1 (旧客户端 bagType=1 走 wearEquip)。
// 聊天面板:左下常驻 (回放/live 共用),页签综合/私聊/附近/行会/
// 队伍/世界/系统,富文本标记剥纯文本;live Enter 聚焦输入框,
// Enter/发送按钮发 9/1 (2s 冷却),私聊页签填目标名。H 开关。
// 任务面板:T 开关/Esc 关闭/?task=1 直达,主线在前,文案走
// TaskDisplayConfig;live 进图自动请求 6/1,点击任务行发
// 6/5 传送 (有飞鞋走飞鞋,否则任务名;3s 去重在会话层)。
// 队伍面板:G 开关/Esc 关闭/?team=1 直达,成员队长在前,
// 附近队伍/申请/邀请行;live 进图自动请求 16/1 (旧客户端
// 进图初始化发),刷新发 16/1+16/9+16/11,行按钮发
// 踢人/转让/申请/回复/接受邀请,开关发 16/10/16/14
// (组队确认无回读,本地状态标注)。
// 行会面板:Y 开关/Esc 关闭/?guild=1 直达,我的行会/成员/
// 行会列表/入会申请/建筑/日志;live 打开拉 10/1 (旧客户端
// 按需发 sendGuildInfo),刷新拉成员/列表/申请/建筑/日志,
// 行按钮发申请加入/同意拒绝/踢人/转让,未入会可创建。
// 好友面板:O 开关/Esc 关闭/?friend=1 直达,好友/关注/
// 黑名单/申请/仇人行;live 打开拉 41/3 三列表+41/8 仇人,
// 行按钮删除/同意拒绝/全部接受,输入名字加好友/关注/黑名单。
// 邮件面板:M 开关/Esc 关闭/?mail=1 直达,列表 time 降序+
// 选中详情/附件;列表由服务端进图下发 50/1 无拉取包,live
// 打开自动选中最新标已读+>120 清理 (旧 MailView),行按钮
// 领取/删除,顶部一键领取/删除已完成。
// 称号面板:N 开关/Esc 关闭/?title=1 直达,普通/自定义双轨
// 列表+佩戴标记 (自己属性回读)+选中详情;live 打开拉
// 54/1+54/3 双列表 (旧 TitleView.init),行按钮佩戴/卸下。
// 时装面板:P 开关/Esc 关闭/?fashion=1 直达,按 type 分节
// 全量配置行+已拥有 Lv/佩戴中+选中详情;live 打开拉 51/1
// (旧 FashionNewView.init),行按钮激活/佩戴切换/升级。
// 兵魂面板:U 开关/Esc 关闭/?soul=1 直达,4 把兵魂阶/星/
// 级+洗炼属性+选中详情;live 打开拉 58/1 (旧
// SoldierSoulWin),行按钮升阶/升星/升级/洗炼/替换。
// 成就面板:K 开关/Esc 关闭/?achieve=1 直达,页签红点+
// 当前页成就行 (可领取在前)+选中奖励+勋章节;live 打开
// 拉 28/1 当前页 (旧 AchievementView),页签切页重拉,
// 行按钮领取 28/2,勋章按钮拉 28/11/升级 28/12。
// 转生/经脉面板:R 开关/Esc 关闭/?circle=1 直达,转生
// 条件+兑换行+经脉节;live 打开拉 11/1 (旧
// RoleExchangView),行按钮兑换 11/3/转生 11/2/经脉
// 升级 11/4;开服天数/系统开放走 sys26 未接入,
// 红点判定透出 null 不冒充。
// 祝福面板:L 开关/Esc 关闭/?bless=1 直达 (L 空闲,
// WASD/F 移动锁怪与既有面板键均未占用),星级/
// 进度/消耗/红点+星级行选中详情;旧 BlessView
// 打开不拉包 (祝福值走属性84/油数走背包),live
// 单次按钮发 18/1(1) 无油数拦截同旧,自动按钮
// 需 VIP>3 或 6 转 (VIP 未接线透出 null) 每
// 150ms 发一次油尽停,关面板停自动同旧 hideView。
// 强化面板:J 开关/Esc 关闭/?strengthen=1 直达
// (J 空闲),五类分节 (装备/四象/特戒/职业戒/
// 字诀) 部位 lv+下一级消耗+选中详情;旧各视图
// 打开 sendStrengthenInit 本类,合并面板 live
// 打开拉全部五类,行按钮发 29/2 强化。
// Boss 面板:X 开关/Esc 关闭/?boss=1 直达
// (X 空闲),页签 (神装/经典/…/个人, mold6
// 等级门槛同旧) + Boss 行 (去重同旧) +
// 选中详情/归属/次数/战斗结果;旧 BossView
// 打开 send_49_1 拉列表、进图初始化亦自动
// 发一次 (会话层不自动发, live 打开面板
// 拉一次),行按钮发 49/2 前往。
// 神魔面板:Z 开关/Esc 关闭/?ghost=1 直达
// (Z 空闲, WASD/F 与既有面板键均未占用),
// 五 pos 行 (等级/祝福值/成功率/红点) +
// 选中详情/共鸣加成/元宝代替;旧 GhostView
// 打开 send_31_1 拉列表、进图初始化亦自动
// 发一次 (会话层不自动发, live 打开面板
// 拉一次),行按钮修炼发 31/2 (满级/结晶
// 不足拦截同旧,绑定金币/元宝余额未接线
// 不拦),自动按钮目标默认下一级 (旧
// GhostAutoView 默认值,弹窗选级未复刻)
// 150ms 定时达级/材料不足停,关面板停。
// 仓库面板:Q 开关/Esc 关闭/?warehouse=1
// 直达 (Q 空闲, WASD/F 与既有面板键均
// 未占用),五页签 42 格 (锁格按 VIP
// 格数, VIP 未接线透出未知) + 选中
// 详情/存取勾选;旧 WarehouseWin 打开
// send_23_1 拉全量+同开背包+勾选页签
// 复位 (live 打开拉一次, 关窗勾选
// 复位同旧),格子取出 23/3/整理 23/6,
// 存取勾选开时背包单击存入 23/2、
// 仓库开着背包双击改存入 (同旧
// BagView),锁格不拦存取。
// 全局面板:E 开关/Esc 关闭/?global=1 直达
// (E 空闲, WASD/F 与既有面板键均未占用),
// 开服天数/服务器时间/各转人数/附近玩家/
// 排行榜/沙城/行会榜/摇钱树/累计在线/
// SystemOpen 开放判定;live 打开按旧行为拉
// 26/45 各转人数 (RoleCircleView) + 26/44
// 附近玩家 (附近页签) + 26/68 摇钱树 (进图
// 自动/福利窗),按钮拉膜拜榜 26/65/沙城
// 26/66/行会榜 26/72/累计在线 26/70/摇一次
// 26/69;回放 sys26 真实帧 (26/8/28/78)
// 同步折叠,转生面板开服天数/经脉系统开放
// 由此接线。第三方文本过滤/上报不复刻。
// 掉落面板:8 开关/Esc 关闭/?drop=1 直达
// (7 已给副本, 8 空闲), 地面掉落行
// (名[极]/货币量/坐标/保护期)+选中
// 详情;旧无掉落面板 (地图直渲+悬停
// showDrop), live 打开不发包 (15/10
// 出生/15/11 消失/15/12/13 名单全
// 服务端推送),按钮选中拾取 15/9/
// 脚下格手动拾取 (保护期/背包判定
// 同旧 pickUpFunction)。
// 私人交易面板:9 开关/Esc 关闭/
// ?deals=1 直达 (9 空闲), 邀请行/
// 双方 5 格/货币/锁定;旧
// PrivateDealsWin 打开不拉包
// (13/3 服务端推送开窗), live
// 打开不发包,按钮发起邀请 13/1/
// 同意拒绝首条 13/2/锁定 13/5/
// 确认 13/7/取消 13/6/货币输入
// 13/4。
// 设置面板:0 开关/Esc 关闭/
// ?setting=1 直达 (7/8/9 已给
// 副本/掉落/交易,1-6 技能,0
// 空闲), 七组开关/数值行+快捷
// 键位+物品拾取标记汇总;旧
// SetUpView 打开不拉包 (快捷键
// 进图初始化拉 17/1|11,17/3
// 全量服务端推送), live 打开
// 不发包、进图自动拉快捷键
// (同背包/装备/任务/队伍先例),
// 开关行点击切换发 17/4,恢复
// 默认按钮发 17/6;?mobile=1
// 走手机版快捷键包 17/11|12|13。
// 锻造面板:- 开关/Esc 关闭/
// ?forge=1 直达 (字母与 0/7/8/9
// 全占用, - 空闲), 合成菜单/
// 合成行/概率档/奖励历史/回收
// 行/洗炼与升星装备行;旧
// ForgeView 打开拉 19/3、
// ForgeRecycleView 打开拉
// 19/7、合成/洗炼/升星打开不
// 拉包, live 打开同旧拉
// 19/3+19/7, 行按钮发 19/1
// 合成/19/2 锻造/19/4 洗炼/
// 19/5 替换/19/6 回收/19/8
// 升星;gameMode 未知默认不
// 传 (?gamemode=0|1 覆盖),
// 子菜单/合成行随之未知。
// 交易行面板:= 开关/Esc 关闭/
// ?trade=1 直达 (- 已给锻造,
// = 空闲), 分类页签/购买行/
// 在售行/领取行/上架候选行;
// 旧 TradeLineWin 打开默认
// 购买页签拉 27/1、切在售/
// 领取页签拉 27/2/27/8、
// 卖页不拉包, live 打开同旧
// 拉 27/1, 行按钮发 27/3
// 购买/27/4 上架 (价格输入
// 框)/27/6 下架/27/7 领取。
// 宠物面板:[ 开关/Esc 关闭/
// ?pet=1 直达 (= 已给交易行,
// [ 空闲), 宠物数量/攻休
// 状态/圣宠行 (激活剩余/
// 展示按钮);旧 RolePetView
// 打开拉 35/1, live 打开同
// 旧拉 35/1, 行按钮发 34/1
// 攻休切换/34/2 召回跟随/
// 35/2 展示切换。
// PK/跨服面板:] 开关/Esc 关闭/
// ?pk=1 直达 ([ 已给宠物,
// ] 空闲), PK 模式行 1-5 可选
// 6 阵营仅展示+跨服申请/结果;
// 旧打开下拉/跨服入口不拉包,
// live 打开同样不拉包, 行按钮
// 发 24/3 设模式/循环切换/
// 33/1 申请跨服 (成功只透出
// 连接计划不自动连跨服)。
// 副本面板:7 开关/Esc 关闭/?fuben=1 直达
// (字母键已全占用: WASD/F 移动锁怪 +
// 既有面板键, 7 空闲不冲突 1-6 技能),
// 当前副本倒计时/波次/剩余怪 + 全副本
// 配置行+选中详情;旧 FuBenView 打开
// 不发 sys20 (20/4/20/5 服务端推送),
// live 打开同样不拉包,按钮退出副本
// 20/2 (确认同旧 suitBtn)/胜利结算+
// 退出 20/3+20/2/选中行发 20/1
// (未定性, 旧仅 DebugView)。
// 商店面板:I 开关/Esc 关闭/?shop=1 直达,类型/页签+
// 商品行 (价格/限购剩余/热卖)+选中详情;live 打开拉
// 12/1 当前类型页签 (旧 ShopView),切类型/页签重拉,
// 行按钮购买 12/2 (npcCog 取 12/3 下发值);服务端
// 12/3 开店自动打开面板 (会话补发 12/1)。
// 活动面板:V 开关/Esc 关闭/?activity=1 直达,act/常驻两
// 列表红点在前,名走活动配置表;全量由服务端下发无拉取
// 包,live 行按钮拉单条 25/2,刷新拉秘境分数 25/15。
// 背包面板:B 开关/Esc 关闭,三页签(道具/装备/材料)格子渲染
// (真实图标:物品图+品质底走 itemIcon 图集,HUD 技能图标走 main
// 图集,?icons=off 关闭;图集未到/帧缺失回退物品名文本占位),
// 单击看详情,live 双击使用物品、进图自动请求背包。
// 零区实测须楼主当次批准。
import { Application, Assets, Container, Graphics, Sprite, Spritesheet, Text } from "pixi.js";
import { egretToPixiSpritesheet, parseMapTiles, visibleTiles } from "../src/assets.mjs";
import {
  dirFromVector, pickAction, frameAt, cameraFor, tileWindowDiff,
} from "../src/scene.mjs";
import { decodeServerPacket, decodeMapChange, decodeSkillList } from "../src/codec.mjs";
import { hudStateFor } from "../src/hud.mjs";
import { MapManifestLoader } from "../src/map_manifest.mjs";
import { EntityStore, PROP } from "../src/entity.mjs";
import { applyServerMessage } from "../src/combat.mjs";
import {
  layersFor, actionCodeForEvent, eventRecog, diffEntityViews, gridToPixel,
  MOVE_TIME_MS, createMoveMotion, motionAdvance, motionMoveTo, motionSetXY,
  actionDurationMs, castActionCode, createActionQueue, enqueueAction,
  advanceActionQueue,
} from "../src/entity_view.mjs";
import { BrowserTransport } from "../src/browser_transport.mjs";
import { loadConfigPackage } from "../src/config_package.mjs";
import { BagStore } from "../src/bag.mjs";
import { bagPanelStateFor, bagCellDetailText } from "../src/bag_panel.mjs";
import { EquipStore } from "../src/equip.mjs";
import { rolePanelStateFor, otherRolePanelStateFor, roleSlotDetailText } from "../src/role_panel.mjs";
import { loadIconAtlases, IconAtlas } from "../src/icon_atlas.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList, fitScale, summarizeDrawList, clipCssFor,
  remeasureAssignedLabels, remeasureAssignedImages }
  from "../src/skin_view.mjs";
import { achievementSkinData, achievementListItemsFor,
  applyAchievementSkinData, achievementSkinSignature,
  achievementDetailSkinData, achievementDetailListItemsFor,
  applyAchievementDetailSkinData, achievementDetailSkinSignature }
  from "../src/achievement_skin_data.mjs";
import { parseSkinIndex, loadSkinClosure }
  from "../src/skin_loader.mjs";
import { applyMainBottomButtonIcons }
  from "../src/main_button_icons.mjs";
import { mainBottomBuffData, AckList, mainBottomListItemsFor,
  applyMainBottomListData, MainBottomLiveState }
  from "../src/main_bottom_data.mjs";
import { ChatStore } from "../src/chat.mjs";
import { chatPanelStateFor } from "../src/chat_panel.mjs";
import { TaskStore, CONVEY } from "../src/task.mjs";
import { taskPanelStateFor } from "../src/task_panel.mjs";
import { TeamStore } from "../src/team.mjs";
import { teamPanelStateFor } from "../src/team_panel.mjs";
import { GuildStore } from "../src/guild.mjs";
import { guildPanelStateFor } from "../src/guild_panel.mjs";
import { ActivityStore } from "../src/activity.mjs";
import { activityPanelStateFor } from "../src/activity_panel.mjs";
import { FriendStore } from "../src/friend.mjs";
import { friendPanelStateFor } from "../src/friend_panel.mjs";
import { MailStore } from "../src/mail.mjs";
import { mailSkinData, mailListItemsFor, applyMailSkinData,
  mailSkinSignature } from "../src/mail_skin_data.mjs";
import { mailPanelStateFor } from "../src/mail_panel.mjs";
import { friendSkinData, friendListItemsFor,
  applyFriendSkinData, friendSkinSignature }
  from "../src/friend_skin_data.mjs";
import { teamSkinData, teamListItemsFor,
  applyTeamSkinData, teamSkinSignature }
  from "../src/team_skin_data.mjs";
import { guildSkinData, guildListItemsFor,
  applyGuildSkinData, guildSkinSignature }
  from "../src/guild_skin_data.mjs";
import { bagSkinData, bagListItemsFor,
  applyBagSkinData, bagSkinSignature }
  from "../src/bag_skin_data.mjs";
import { warehouseSkinData, warehouseListItemsFor,
  applyWarehouseSkinData, warehouseSkinSignature }
  from "../src/warehouse_skin_data.mjs";
import { shopSkinData, shopListItemsFor,
  applyShopSkinData, shopSkinSignature }
  from "../src/shop_skin_data.mjs";
import { roleSkinData, roleListItemsFor,
  applyRoleSkinData, roleSkinSignature }
  from "../src/role_skin_data.mjs";
import { titleSkinData, titleListItemsFor,
  applyTitleSkinData, titleSkinSignature }
  from "../src/title_skin_data.mjs";
import { strengthenSkinData, strengthenListItemsFor,
  applyStrengthenSkinData, strengthenSkinSignature }
  from "../src/strengthen_skin_data.mjs";
import { fashionSkinData, fashionListItemsFor,
  applyFashionSkinData, fashionSkinSignature }
  from "../src/fashion_skin_data.mjs";
import { blessSkinData, blessListItemsFor,
  applyBlessSkinData, blessSkinSignature }
  from "../src/bless_skin_data.mjs";
import { circleSkinData, circleListItemsFor,
  applyCircleSkinData, circleSkinSignature }
  from "../src/circle_skin_data.mjs";
import { meridianSkinData, meridianListItemsFor,
  applyMeridianSkinData, meridianSkinSignature }
  from "../src/meridian_skin_data.mjs";
import { skillSkinData, skillListItemsFor,
  applySkillSkinData, skillSkinSignature }
  from "../src/skill_skin_data.mjs";
import { ghostSkinData, ghostListItemsFor,
  applyGhostSkinData, ghostSkinSignature }
  from "../src/ghost_skin_data.mjs";
import { soldierSoulSkinData,
  soldierSoulListItemsFor,
  applySoldierSoulSkinData,
  soldierSoulSkinSignature,
  SOUL_VIEW_SKIN_RELS }
  from "../src/soldier_soul_skin_data.mjs";
import { taskSkinData, taskListItemsFor,
  applyTaskSkinData, taskSkinSignature }
  from "../src/task_skin_data.mjs";
import { settingSkinData, settingListItemsFor,
  applySettingSkinData, settingSkinSignature,
  SETTING_VIEW_SKIN_RELS }
  from "../src/setting_skin_data.mjs";
import { chatSkinData, chatListItemsFor,
  applyChatSkinData, chatSkinSignature }
  from "../src/chat_skin_data.mjs";
import { bossSkinData, bossListItemsFor,
  applyBossSkinData, bossSkinSignature }
  from "../src/boss_skin_data.mjs";
import { privateDealsSkinData,
  privateDealsListItemsFor,
  applyPrivateDealsSkinData,
  privateDealsSkinSignature }
  from "../src/private_deals_skin_data.mjs";
import { rolePetSkinData,
  rolePetListItemsFor,
  applyRolePetSkinData,
  rolePetSkinSignature }
  from "../src/role_pet_skin_data.mjs";
import { ruleSkinData, ruleListItemsFor,
  applyRuleSkinData, ruleSkinSignature }
  from "../src/rule_skin_data.mjs";
import { tradeLineSkinData,
  tradeLineListItemsFor,
  applyTradeLineSkinData,
  tradeLineSkinSignature,
  TRADE_LINE_VIEW_SKIN_RELS }
  from "../src/trade_line_skin_data.mjs";
import { fubenSkinData,
  fubenListItemsFor,
  applyFubenSkinData,
  fubenSkinSignature }
  from "../src/fuben_skin_data.mjs";
import { activityCopiesSkinData,
  activityCopiesListItemsFor,
  applyActivityCopiesSkinData,
  activityCopiesSkinSignature }
  from "../src/activity_copies_skin_data.mjs";
import { worshipSkinData,
  worshipListItemsFor,
  applyWorshipSkinData,
  worshipSkinSignature }
  from "../src/worship_skin_data.mjs";
import { rankSkinData,
  rankListItemsFor,
  applyRankSkinData,
  rankSkinSignature }
  from "../src/rank_skin_data.mjs";
import { rankTypeForBtn }
  from "../src/rank.mjs";
import { flyShoesSkinData,
  flyShoesListItemsFor,
  applyFlyShoesSkinData,
  flyShoesSkinSignature }
  from "../src/flyshoes_skin_data.mjs";
import { cumulativeOnlineSkinData,
  cumulativeOnlineListItemsFor,
  applyCumulativeOnlineSkinData,
  cumulativeOnlineSkinSignature }
  from "../src/cumulative_online_skin_data.mjs";
import { donationRankSkinData,
  donationRankListItemsFor,
  applyDonationRankSkinData,
  donationRankSkinSignature }
  from "../src/donation_rank_skin_data.mjs";
import { firstChargeSkinData,
  firstChargeListItemsFor,
  applyFirstChargeSkinData,
  firstChargeSkinSignature }
  from "../src/first_charge_skin_data.mjs";
import { secondChargeSkinData,
  secondChargeListItemsFor,
  applySecondChargeSkinData,
  secondChargeSkinSignature }
  from "../src/second_charge_skin_data.mjs";
import { onlineRewardsSkinData,
  onlineRewardsListItemsFor,
  applyOnlineRewardsSkinData,
  onlineRewardsSkinSignature,
  onlineRewardsTipsSkinData,
  onlineRewardsTipsListItemsFor,
  applyOnlineRewardsTipsSkinData,
  onlineRewardsTipsSkinSignature }
  from "../src/online_rewards_skin_data.mjs";
import { vipPrivilegeSkinData,
  vipPrivilegeListItemsFor,
  applyVipPrivilegeSkinData,
  vipPrivilegeSkinSignature }
  from "../src/vip_privilege_skin_data.mjs";
import { ROLE_EXCHANGE_SAMPLE_ENTRIES,
  roleExchangeSkinData,
  roleExchangeListItemsFor,
  applyRoleExchangeSkinData,
  roleExchangeSkinSignature }
  from "../src/role_exchange_skin_data.mjs";
import { roleEquipSkinData,
  roleEquipListItemsFor,
  applyRoleEquipSkinData,
  roleEquipSkinSignature }
  from "../src/role_equip_skin_data.mjs";
import { newRingSkinData,
  newRingListItemsFor,
  applyNewRingSkinData,
  newRingSkinSignature }
  from "../src/new_ring_skin_data.mjs";
import { halidomSkinData,
  halidomListItemsFor,
  applyHalidomSkinData,
  halidomSkinSignature }
  from "../src/halidom_skin_data.mjs";
import { ringIconSkinData,
  RING_ICON_SAMPLE_DATA,
  ringIconListItemsFor,
  applyRingIconSkinData,
  ringIconSkinSignature }
  from "../src/ring_icon_skin_data.mjs";
import { openServerTreasureSkinData,
  openServerTreasureListItemsFor,
  applyOpenServerTreasureSkinData,
  openServerTreasureSkinSignature }
  from "../src/open_server_treasure_skin_data.mjs";
import { openServerSportsSkinData,
  openServerSportsListItemsFor,
  applyOpenServerSportsSkinData,
  openServerSportsSkinSignature }
  from "../src/open_server_sports_skin_data.mjs";
import { openServerGiftSkinData,
  openServerGiftListItemsFor,
  applyOpenServerGiftSkinData,
  openServerGiftSkinSignature }
  from "../src/open_server_gift_skin_data.mjs";
import { investmentSkinData,
  investmentListItemsFor,
  applyInvestmentSkinData,
  investmentSkinSignature }
  from "../src/investment_skin_data.mjs";
import { fubenRankSkinData,
  fubenRankListItemsFor,
  applyFubenRankSkinData,
  fubenRankSkinSignature }
  from "../src/fuben_rank_skin_data.mjs";
import { bagMiscSkinData,
  bagMiscListItemsFor,
  applyBagMiscSkinData,
  bagMiscSkinSignature }
  from "../src/bag_misc_skin_data.mjs";
import { friendMiscSkinData,
  friendMiscListItemsFor,
  applyFriendMiscSkinData,
  friendMiscSkinSignature }
  from "../src/friend_misc_skin_data.mjs";
import { activityWarSkinData,
  activityWarListItemsFor,
  applyActivityWarSkinData,
  activityWarSkinSignature,
  ACTIVITY_WAR_SAMPLE_DATA }
  from "../src/activity_war_skin_data.mjs";
import { wordFormulaSkinData,
  wordFormulaListItemsFor,
  applyWordFormulaSkinData,
  wordFormulaSkinSignature }
  from "../src/word_formula_skin_data.mjs";
import { fourImagesSkinData,
  fourImagesListItemsFor,
  applyFourImagesSkinData,
  fourImagesSkinSignature }
  from "../src/four_images_skin_data.mjs";
import { sevenDayLoginSkinData,
  sevenDayLoginListItemsFor,
  applySevenDayLoginSkinData,
  sevenDayLoginSkinSignature }
  from "../src/seven_day_login_skin_data.mjs";
import { secretLandSkinData,
  secretLandListItemsFor,
  applySecretLandSkinData,
  secretLandSkinSignature }
  from "../src/secret_land_skin_data.mjs";
import { autoReviveSkinData,
  autoReviveListItemsFor,
  applyAutoReviveSkinData,
  autoReviveSkinSignature }
  from "../src/auto_revive_skin_data.mjs";
import { mapMaxSkinData,
  mapMaxListItemsFor,
  applyMapMaxSkinData,
  mapMaxSkinSignature }
  from "../src/map_max_skin_data.mjs";
import { mapMiniSkinData,
  mapMiniListItemsFor,
  applyMapMiniSkinData,
  mapMiniSkinSignature }
  from "../src/map_mini_skin_data.mjs";
import { callSkinData,
  callListItemsFor,
  applyCallSkinData,
  callSkinSignature }
  from "../src/call_skin_data.mjs";
import { violentSkinData,
  violentListItemsFor,
  applyViolentSkinData,
  violentSkinSignature }
  from "../src/violent_skin_data.mjs";
import { bossBoxSkinData,
  bossBoxListItemsFor,
  applyBossBoxSkinData,
  bossBoxSkinSignature }
  from "../src/boss_box_skin_data.mjs";
import { washRedNameSkinData,
  washRedNameListItemsFor,
  applyWashRedNameSkinData,
  washRedNameSkinSignature }
  from "../src/wash_red_name_skin_data.mjs";
import { shabakRewardsSkinData,
  shabakRewardsListItemsFor,
  applyShabakRewardsSkinData,
  shabakRewardsSkinSignature }
  from "../src/shabak_rewards_skin_data.mjs";
import { npcSkinData, npcListItemsFor,
  applyNpcSkinData, npcSkinSignature }
  from "../src/npc_skin_data.mjs";
import { rechargeSkinData,
  rechargeListItemsFor,
  applyRechargeSkinData,
  rechargeSkinSignature }
  from "../src/recharge_skin_data.mjs";
import { rechargeRequestSkinData,
  rechargeRequestListItemsFor,
  applyRechargeRequestSkinData,
  rechargeRequestSkinSignature }
  from "../src/recharge_request_skin_data.mjs";
import { forgeSkinData,
  forgeListItemsFor,
  applyForgeSkinData,
  forgeSkinSignature }
  from "../src/forge_skin_data.mjs";
import { forgeRecycleSkinData,
  forgeRecycleListItemsFor,
  applyForgeRecycleSkinData,
  forgeRecycleSkinSignature }
  from "../src/forge_recycle_skin_data.mjs";
import { forgeRefiningSkinData,
  forgeRefiningListItemsFor,
  applyForgeRefiningSkinData,
  forgeRefiningSkinSignature }
  from "../src/forge_refining_skin_data.mjs";
import { forgeUpStarSkinData,
  forgeUpStarListItemsFor,
  applyForgeUpStarSkinData,
  forgeUpStarSkinSignature }
  from "../src/forge_upstar_skin_data.mjs";
import { forgeSynthesisSkinData,
  forgeSynthesisListItemsFor,
  applyForgeSynthesisSkinData,
  forgeSynthesisSkinSignature }
  from "../src/forge_synthesis_skin_data.mjs";
import { forgeWinSkinData,
  forgeWinListItemsFor,
  applyForgeWinSkinData,
  forgeWinSkinSignature }
  from "../src/forge_win_skin_data.mjs";
import { baptismWinSkinData,
  baptismWinListItemsFor,
  applyBaptismWinSkinData,
  baptismWinSkinSignature }
  from "../src/baptism_win_skin_data.mjs";
import { recycleWinSkinData,
  recycleWinListItemsFor,
  applyRecycleWinSkinData,
  recycleWinSkinSignature }
  from "../src/recycle_win_skin_data.mjs";
import { tipsSkillDescSkinData,
  tipsSkillDescListItemsFor,
  applyTipsSkillDescSkinData,
  tipsSkillDescSkinSignature }
  from "../src/tips_skill_desc_skin_data.mjs";
import { tipsMoneySkinData,
  tipsMoneyListItemsFor,
  applyTipsMoneySkinData,
  tipsMoneySkinSignature }
  from "../src/tips_money_skin_data.mjs";
import { tipsBuffSkinData,
  tipsBuffListItemsFor,
  applyTipsBuffSkinData,
  tipsBuffSkinSignature }
  from "../src/tips_buff_skin_data.mjs";
import { tipsDropSkinData,
  tipsDropListItemsFor,
  applyTipsDropSkinData,
  tipsDropSkinSignature }
  from "../src/tips_drop_skin_data.mjs";
import { tipsLookRewardsSkinData,
  tipsLookRewardsListItemsFor,
  applyTipsLookRewardsSkinData,
  tipsLookRewardsSkinSignature }
  from "../src/tips_look_rewards_skin_data.mjs";
import { tipsSoldierSoulSkinData,
  tipsSoldierSoulListItemsFor,
  applyTipsSoldierSoulSkinData,
  tipsSoldierSoulSkinSignature }
  from "../src/tips_soldier_soul_skin_data.mjs";
import { tipsActorSkinData,
  tipsActorListItemsFor,
  applyTipsActorSkinData,
  tipsActorSkinSignature }
  from "../src/tips_actor_skin_data.mjs";
import { tipsBossRefreshSkinData,
  tipsBossRefreshListItemsFor,
  applyTipsBossRefreshSkinData,
  tipsBossRefreshSkinSignature }
  from "../src/tips_boss_refresh_skin_data.mjs";
import { tipsUseItemSkinData,
  tipsUseItemListItemsFor,
  applyTipsUseItemSkinData,
  tipsUseItemSkinSignature }
  from "../src/tips_use_item_skin_data.mjs";
import { tipsUseItem2SkinData,
  tipsUseItem2ListItemsFor,
  applyTipsUseItem2SkinData,
  tipsUseItem2SkinSignature }
  from "../src/tips_use_item2_skin_data.mjs";
import { tipsGoodEquipSkinData,
  tipsGoodEquipListItemsFor,
  applyTipsGoodEquipSkinData,
  tipsGoodEquipSkinSignature }
  from "../src/tips_good_equip_skin_data.mjs";
import { tipsEquipFashionSkinData,
  tipsEquipFashionListItemsFor,
  applyTipsEquipFashionSkinData,
  tipsEquipFashionSkinSignature }
  from "../src/tips_equip_fashion_skin_data.mjs";
import { tipsInsuffResourcesSkinData,
  tipsInsuffResourcesListItemsFor,
  applyTipsInsuffResourcesSkinData,
  tipsInsuffResourcesSkinSignature }
  from "../src/tips_insuff_resources_skin_data.mjs";
import { tipsEquipContrastSkinData,
  tipsEquipContrastListItemsFor,
  applyTipsEquipContrastSkinData,
  tipsEquipContrastSkinSignature }
  from "../src/tips_equip_contrast_skin_data.mjs";
import { tipsStarLevelSkinData,
  tipsStarLevelListItemsFor,
  applyTipsStarLevelSkinData,
  tipsStarLevelSkinSignature }
  from "../src/tips_star_level_skin_data.mjs";
import { tipsAttrItemSkinData,
  tipsAttrItemListItemsFor,
  applyTipsAttrItemSkinData,
  tipsAttrItemSkinSignature }
  from "../src/tips_attr_item_skin_data.mjs";
import { tipsEquipSkinData,
  tipsEquipListItemsFor,
  applyTipsEquipSkinData,
  tipsEquipSkinSignature }
  from "../src/tips_equip_skin_data.mjs";
import { getPropsSkinData,
  getPropsListItemsFor,
  applyGetPropsSkinData,
  getPropsSkinSignature }
  from "../src/get_props_skin_data.mjs";
import { gaimItemSkinData,
  gaimItemListItemsFor,
  applyGaimItemSkinData,
  gaimItemSkinSignature }
  from "../src/gaim_item_skin_data.mjs";
import { giftSelectSkinData,
  giftSelectListItemsFor,
  applyGiftSelectSkinData,
  giftSelectSkinSignature }
  from "../src/common_gift_select_skin_data.mjs";
import { giftShowSkinData,
  giftShowListItemsFor,
  applyGiftShowSkinData,
  giftShowSkinSignature }
  from "../src/common_gift_show_skin_data.mjs";
import { commonDialogSkinData,
  commonDialogListItemsFor,
  applyCommonDialogSkinData,
  commonDialogSkinSignature }
  from "../src/common_dialog_skin_data.mjs";
import { commonTarBtnSkinData,
  commonTarBtnListItemsFor,
  applyCommonTarBtnSkinData,
  commonTarBtnSkinSignature }
  from "../src/common_tar_btn_skin_data.mjs";
import { circleTipsSkinData,
  circleTipsListItemsFor,
  applyCircleTipsSkinData,
  circleTipsSkinSignature }
  from "../src/circle_tips_skin_data.mjs";
import { commonViewSkinData,
  commonViewListItemsFor,
  applyCommonViewSkinData,
  commonViewSkinSignature,
  COMMON_VIEW_COMMON217 }
  from "../src/common_view_skin_data.mjs";
import { versionUpdateSkinData,
  versionUpdateListItemsFor,
  applyVersionUpdateSkinData,
  versionUpdateSkinSignature }
  from "../src/version_update_skin_data.mjs";
import { activityCommonSkinData,
  activityCommonListItemsFor,
  applyActivityCommonSkinData,
  activityCommonSkinSignature }
  from "../src/activity_common_skin_data.mjs";
import { itemCellSkinData,
  itemCellListItemsFor,
  applyItemCellSkinData,
  itemCellSkinSignature }
  from "../src/item_cell_skin_data.mjs";
import { barRedDotSkinData,
  barRedDotListItemsFor,
  applyBarRedDotSkinData,
  barRedDotSkinSignature }
  from "../src/bar_red_dot_skin_data.mjs";
import { btnSkinData,
  btnListItemsFor,
  applyBtnSkinData,
  btnSkinSignature }
  from "../src/btn_skin_data.mjs";
import { mainBtnSkinData,
  mainBtnListItemsFor,
  applyMainBtnSkinData,
  mainBtnSkinSignature }
  from "../src/mainbtn_skin_data.mjs";
import { miscBtnSkinData,
  miscBtnListItemsFor,
  applyMiscBtnSkinData,
  miscBtnSkinSignature }
  from "../src/misc_btn_skin_data.mjs";
import { viewFrameSkinData,
  viewFrameListItemsFor,
  applyViewFrameSkinData,
  viewFrameSkinSignature }
  from "../src/view_frame_skin_data.mjs";
import { commonControlSkinData,
  commonControlListItemsFor,
  applyCommonControlSkinData,
  commonControlSkinSignature }
  from "../src/common_control_skin_data.mjs";
import { rootSkinData,
  rootListItemsFor,
  applyRootSkinData,
  rootSkinSignature }
  from "../src/root_skin_data.mjs";
import { euiDefaultSkinData,
  euiDefaultListItemsFor,
  applyEuiDefaultSkinData,
  euiDefaultSkinSignature }
  from "../src/eui_default_skin_data.mjs";
import { createRoleSkinData,
  createRoleListItemsFor,
  applyCreateRoleSkinData,
  createRoleSkinSignature }
  from "../src/create_role_skin_data.mjs";
import { inspireSkinData,
  inspireListItemsFor,
  applyInspireSkinData,
  inspireSkinSignature,
  INSPIRE_REAL_COSTS }
  from "../src/inspire_skin_data.mjs";
import { changePowerfulSkinData,
  changePowerfulListItemsFor,
  applyChangePowerfulSkinData,
  changePowerfulSkinSignature }
  from "../src/change_powerful_skin_data.mjs";
import { gonggaoSkinData,
  gonggaoListItemsFor,
  applyGonggaoSkinData,
  gonggaoSkinSignature }
  from "../src/gonggao_skin_data.mjs";
import { mainServerInfoSkinData,
  mainServerInfoListItemsFor,
  applyMainServerInfoSkinData,
  mainServerInfoSkinSignature }
  from "../src/main_server_info_skin_data.mjs";
import { cautionSkinData,
  cautionListItemsFor,
  applyCautionSkinData,
  cautionSkinSignature }
  from "../src/caution_skin_data.mjs";
import { guanzhiSkinData,
  guanzhiListItemsFor,
  applyGuanzhiSkinData,
  guanzhiSkinSignature }
  from "../src/guanzhi_skin_data.mjs";
import { zhuanzhiSkinData,
  zhuanzhiListItemsFor,
  applyZhuanzhiSkinData,
  zhuanzhiSkinSignature }
  from "../src/zhuanzhi_skin_data.mjs";
import { shachengSkinData,
  shachengListItemsFor,
  applyShachengSkinData,
  shachengSkinSignature }
  from "../src/shacheng_skin_data.mjs";
import { ghostAutoSkinData,
  ghostAutoListItemsFor,
  applyGhostAutoSkinData,
  ghostAutoSkinSignature }
  from "../src/ghost_auto_skin_data.mjs";
import { setupDropdownSkinData,
  setupDropdownListItemsFor,
  applySetupDropdownSkinData,
  setupDropdownSkinSignature }
  from "../src/setup_dropdown_skin_data.mjs";
import { teamMainAddSkinData,
  teamMainAddListItemsFor,
  applyTeamMainAddSkinData,
  teamMainAddSkinSignature }
  from "../src/team_main_add_skin_data.mjs";
import { crystalIdentifySkinData,
  crystalIdentifyListItemsFor,
  applyCrystalIdentifySkinData,
  crystalIdentifySkinSignature }
  from "../src/crystal_identify_skin_data.mjs";
import { growWaySkinData,
  growWayListItemsFor,
  applyGrowWaySkinData,
  growWaySkinSignature }
  from "../src/grow_way_skin_data.mjs";
import { activityTimingSkinData,
  activityTimingListItemsFor,
  applyActivityTimingSkinData,
  activityTimingSkinSignature }
  from "../src/activity_timing_skin_data.mjs";
import { magicBossInfoSkinData,
  magicBossInfoListItemsFor,
  applyMagicBossInfoSkinData,
  magicBossInfoSkinSignature }
  from "../src/magic_boss_info_skin_data.mjs";
import { shopBatchBuySkinData,
  shopBatchBuyListItemsFor,
  applyShopBatchBuySkinData,
  shopBatchBuySkinSignature }
  from "../src/shop_batch_buy_skin_data.mjs";
import { dimensionBossSkinData,
  dimensionBossListItemsFor,
  applyDimensionBossSkinData,
  dimensionBossSkinSignature }
  from "../src/dimension_boss_skin_data.mjs";
import { activityWelfareSkinData,
  activityWelfareListItemsFor,
  applyActivityWelfareSkinData,
  activityWelfareSkinSignature }
  from "../src/activity_welfare_skin_data.mjs";
import { forgeRecordSkinData,
  forgeRecordListItemsFor,
  applyForgeRecordSkinData,
  forgeRecordSkinSignature,
  forgeRecordDesc }
  from "../src/forge_record_skin_data.mjs";
import { vipSkinData,
  vipListItemsFor,
  applyVipSkinData,
  applyVipGaimSkinData,
  vipSkinSignature }
  from "../src/vip_skin_data.mjs";
import { TitleStore } from "../src/title.mjs";
import { titlePanelStateFor } from "../src/title_panel.mjs";
import { FashionStore } from "../src/fashion.mjs";
import { fashionPanelStateFor } from "../src/fashion_panel.mjs";
import { SoldierSoulStore } from "../src/soldier_soul.mjs";
import { soldierSoulPanelStateFor } from "../src/soldier_soul_panel.mjs";
import { AchievementStore } from "../src/achievement.mjs";
import { achievementPanelStateFor } from "../src/achievement_panel.mjs";
import { ShopStore } from "../src/shop.mjs";
import { shopPanelStateFor } from "../src/shop_panel.mjs";
import { CircleStore } from "../src/circle.mjs";
import { circlePanelStateFor } from "../src/circle_panel.mjs";
import { BlessStore, BLESS_ITEM_ID, BLESS_AUTO_INTERVAL_MS } from "../src/bless.mjs";
import { blessPanelStateFor } from "../src/bless_panel.mjs";
import { StrengthenStore } from "../src/strengthen.mjs";
import { strengthenPanelStateFor } from "../src/strengthen_panel.mjs";
import { BossStore } from "../src/boss.mjs";
import { bossPanelStateFor } from "../src/boss_panel.mjs";
import { GhostStore, GHOST_ITEM_ID,
         GHOST_AUTO_INTERVAL_MS } from "../src/ghost.mjs";
import { ghostPanelStateFor } from "../src/ghost_panel.mjs";
import { WarehouseStore } from "../src/warehouse.mjs";
import { warehousePanelStateFor }
  from "../src/warehouse_panel.mjs";
import { GlobalStore, RANK_DETAIL_TYPE }
  from "../src/global.mjs";
import { RankStore } from "../src/rank.mjs";
import { globalPanelStateFor }
  from "../src/global_panel.mjs";
import { FubenStore } from "../src/fuben.mjs";
import { fubenPanelStateFor }
  from "../src/fuben_panel.mjs";
import { DropStore } from "../src/drop.mjs";
import { dropPanelStateFor }
  from "../src/drop_panel.mjs";
import { PrivateDealsStore }
  from "../src/private_deals.mjs";
import { privateDealsPanelStateFor }
  from "../src/private_deals_panel.mjs";
import { SettingStore, SETTING_KEY }
  from "../src/setting.mjs";
import { settingPanelStateFor }
  from "../src/setting_panel.mjs";
import { ForgeStore }
  from "../src/forge.mjs";
import { forgePanelStateFor }
  from "../src/forge_panel.mjs";
import { TradeLineStore }
  from "../src/trade_line.mjs";
import { tradeLinePanelStateFor }
  from "../src/trade_line_panel.mjs";
import { PetSettingStore }
  from "../src/pet_setting.mjs";
import { petSettingPanelStateFor }
  from "../src/pet_setting_panel.mjs";
import { PkStore } from "../src/pk.mjs";
import { KuafuStore }
  from "../src/kuafu.mjs";
import { pkKuafuPanelStateFor }
  from "../src/pk_kuafu_panel.mjs";
import { Platform4366Store }
  from "../src/platform4366.mjs";

const hud = document.getElementById("hud");
const params = new URLSearchParams(location.search);
let manifestUrl = new URL(params.get("manifest") || "./manifest.json", location.href);
let manifest = await (await fetch(manifestUrl)).json();
const assetUrl = (rel) => new URL(manifest.assetBase + rel, manifestUrl).href;

// ---- 配置包: 异步加载不阻塞首帧, 到达后 HUD 技能格补名 ----
let configTables = null;
let configPromise = null;
let configNotice = "配置包加载中…";
let configInfo = { loaded: false };
if (params.get("config") === "off") {
  configNotice = "配置包已关闭 (?config=off)";
} else {
  const configUrl = params.get("config")
    ? new URL(params.get("config"), location.href).href
    : assetUrl("resource_Publish/cfg/config.xml");
  configPromise = loadConfigPackage(configUrl);
  configPromise.then((pkg) => {
    configTables = pkg.tables;
    configInfo = { loaded: true, format: pkg.format,
      tableCount: pkg.tableCount, counts: pkg.counts };
    configNotice = `配置包已加载 ${pkg.tableCount} 表`
      + ` (物品 ${pkg.counts.StdItems}/技能 ${pkg.counts.SkillConf})`;
  }).catch((e) => {
    configInfo = { loaded: false, error: e.message };
    configNotice = `⚠ 配置包加载失败 (${e.message}), 技能名占位显示`;
  });
}

// ---- 图标图集: 异步加载不阻塞首帧, 到达后背包/HUD 显示真实图标 ----
let iconResolver = null;
let iconInfo = { loaded: false };
let iconNotice = "图标图集加载中…";
if (params.get("icons") === "off") {
  iconNotice = "图标图集已关闭 (?icons=off)";
} else {
  loadIconAtlases({ assetUrl }).then(({ resolver, errors }) => {
    iconResolver = resolver;
    const counts = resolver.counts();
    iconInfo = { loaded: resolver.loaded, ...counts, errors,
      quality0: !!resolver.qualityFrame(0),
      skillSample: !!resolver.skillFrame("skillicon_zs7"),
      // 样本背景串: 回放 fixture 无 sys8/技能时也能核页内 CSS 生成
      sampleBagBg: resolver.bagCellBackground(
        { empty: false, iconName: "10000", qualityBg: "quality_0" }, 48)
        ?.backgroundPosition ?? null,
      sampleSkillBg: resolver.skillSlotBackground(
        { empty: false, iconName: "skillicon_zs7" }, 44)
        ?.backgroundPosition ?? null };
    iconNotice = resolver.loaded
      ? `图标图集已加载 物品 ${counts.itemFrames} 帧/技能 ${counts.skillFrames} 帧`
        + (Object.keys(errors).length ? ` (部分失败 ${JSON.stringify(errors)})` : "")
      : `⚠ 图标图集加载失败 (${JSON.stringify(errors)}), 图标文本占位`;
    // 面板重绘靠 updateBagPanel 的图标就绪标记 (此处模块可能尚未
    // 初始化完 entityScene, 不能直接调用)。
  }).catch((e) => {
    iconInfo = { loaded: false, error: e.message };
    iconNotice = `⚠ 图标图集加载失败 (${e.message}), 图标文本占位`;
  });
}
const bgStyle = (bg) => bg
  ? ` style="background-image:${bg.backgroundImage};background-size:${bg.backgroundSize};`
    + `background-position:${bg.backgroundPosition};background-repeat:no-repeat"`
  : "";

// ---- 皮肤 1:1 覆盖层 (?skin=mainbottom|achievement|
// achievedetail|mail|friend|team|guild|bag|warehouse|shop|role,
// 默认关,
// 不动现有 HUD/面板): 加载对应 EXML + default.res.json, 按绘制清单把
// Image/Label/Button 内联底图渲染到设计尺寸等比缩放的覆盖层。
// skinName 引用皮肤经 skin-index.json (tools/make_skin_index.mjs
// 在 assetBase 侧本地生成, 不入仓) 拉传递闭包后展开; 索引缺失
// 退回未展开 (矩形已知时画虚线框标注) 并在状态栏显形;
// scale9Grid 九宫格按旧 Egret 公式九切片渲染 (图集帧), 非图集
// 单图与无效 grid 仍整图拉伸并在状态栏计数显形; Label 按旧
// TextField 公式测量, 字宽用 canvas measureText 真测 (同
// egret.web 的 font 串拼法); Scroller clip 逐元素 clip-path
// inset 裁剪 (同旧 viewport scrollRect), 完全裁掉跳过渲染
// 并计数显形; 加载失败不崩页。
let skinNotice = "";
const skinKind = ["mainbottom", "achievement", "achievedetail",
  "mail", "friend", "team", "guild", "bag", "warehouse", "shop",
  "role", "title", "strengthen", "fashion", "bless", "circle",
  "meridian", "skill", "ghost", "soldiersoul",
  "task", "setting", "chat", "boss",
  "privatedeals", "rolepet", "rule",
  "tradeline", "fuben",
  "activitycopies", "worship", "rank",
  "flyshoes", "vip",
  "cumulativeonline", "donationrank",
  "firstcharge", "secondcharge",
  "onlinerewards", "secretland",
  "autorevive", "mapmax", "mapmini", "call",
  "violent", "bossbox",
  "washredname", "shabakrewards", "npc",
  "recharge",
  "rechargerequest",
  "forge",
  "forgerecord", "forgerecycle",
  "forgerefining", "forgeupstar",
  "forgesynthesis", "forgewin",
  "baptismwin", "recyclewin",
  "tipsskilldesc", "tipsmoney",
  "tipsbuff", "tipsdrop",
  "tipslookrewards",
  "tipssoldiersoul", "tipsactor",
  "tipsbossrefresh", "tipsuseitem",
  "tipsuseitem2", "tipsgoodequip",
  "tipsequipfashion",
  "tipsinsuffresources",
  "tipsequipcontrast",
  "tipsstarlevel",
  "tipsattritem",
  "tipsequip", "getprops", "gaimitem",
  "giftselect", "giftshow",
  "commondialog", "commontarbtn",
  "circletips", "commonview",
  "versionupdate", "activitycommon",
  "itemcell", "barreddot", "btn",
  "mainbtn", "miscbtn", "viewframe",
  "commoncontrol", "rootskin",
  "euidefault", "createrole",
  "inspire", "changepowerful", "gonggao",
  "mainserverinfo", "caution", "guanzhi",
  "zhuanzhi", "shacheng", "ghostauto",
  "setupdropdown", "teammainadd",
  "crystalidentify", "growway",
  "timing", "magicbossinfo",
  "shopbatchbuy", "dimensionboss",
  "activitywelfare", "onlinerewardstips",
  "vipprivilege", "roleexchange",
  "roleequip",
  "newring",
  "halidom",
  "ringicon",
  "opentreasure",
  "opensports",
  "opengift",
  "invest",
  "sevenday",
  "fubenrank",
  "bagmisc",
  "friendmisc",
  "activitywar",
  "wordformula",
  "fourimages"]
  .includes(params.get("skin")) ? params.get("skin") : null;
let skinInfo = { enabled: !!skinKind, kind: skinKind, loaded: false };
// 覆盖层 live 重建: 实体 buff (4/1·4/4 endTime2 + 4/6 CD)
// 与攻击者列表 (5/6 进、消失/死亡移除、20s 过期) 折叠进
// MainBottomLiveState; 主循环 500ms 比签名, 变了才重建。
// ?skinbuff/?skinattack 样本模式不接 live (验赋值用)。
const skinLive = {
  state: new MainBottomLiveState(),
  rebuild: null, lastSig: null, lastCheck: 0, rebuilds: 0,
  sample: !!(params.get("skinbuff") || params.get("skinattack")),
};
const skinCounterAtk = () => {
  try {
    return !!(currentSetting()
      ?.getValue(1, SETTING_KEY.counterAtk));
  } catch { return true; }
};
const noteSkinEvent = (ev, store) => {
  if (skinKind !== "mainbottom" || skinLive.sample) return;
  skinLive.state.noteEvent(ev, { store,
    now: performance.now(), counterAtk: skinCounterAtk() });
};
// 成就覆盖层数据: 真实 AchievementStore (回放/live) + 配置表;
// ?skintab=0|1 页签、?skinpage=<optTab 下标> 选页; 声望/
// 开服天数/勋章属性串来源未核, 不喂 (赋值层显形不冒充),
// 等级/转生取自己实体属性。currentAchievements 定义在后,
// 本函数只在主循环/覆盖层异步回调里调用, 那时已初始化。
const buildAchievementSkinData = () => {
  // 覆盖层异步回调可能抢在 replay/live/entityScene 初始化
  // 前恢复 (顶层 await 竞态), TDZ 时按未加载处理, 主循环
  // 签名重建会在初始化后补上真实数据。
  let self = null, store = null;
  try {
    self = entityScene?.store?.self ?? null;
    store = currentAchievements();
  } catch { /* 初始化未完, 未加载态 */ }
  return achievementSkinData({
    store, tables: configTables,
    tabIndex: params.get("skintab") === "1" ? 1 : 0,
    selectedPageIndex: Number(params.get("skinpage") ?? 0) || 0,
    playerLevel: self?.props.get(PROP.AP_LEVEL) ?? null,
    circle: self?.props.get(PROP.AP_ACTOR_CIRCLE) ?? null,
  });
};
// 奖励弹窗覆盖层数据: ?skinachieve=<成就id>, 页默认取
// AchievementStore 当前页 (旧 open 只查当前页),
// ?skinachievepage=<页> 显式覆盖供样本核对; id/页缺失
// 时赋值层 missingConf 显形不猜。TDZ 处理同上。
const buildAchievementDetailSkinData = () => {
  let store = null;
  try { store = currentAchievements(); } catch { /* 未初始化 */ }
  const pageParam = Number(params.get("skinachievepage"));
  const idParam = Number(params.get("skinachieve"));
  return achievementDetailSkinData({
    tables: configTables,
    pageIndex: pageParam > 0 ? pageParam
      : store?.pageIndex ?? null,
    achieveId: idParam > 0 ? idParam : null,
  });
};
// 邮件覆盖层数据: 真实 MailStore (回放/live) + 配置表;
// ?skinmail=<邮件id> 指定选中封, 缺省选中最新一封 (旧
// onRefreshMail); 旧 open/选中标已读发包属交互层, 覆盖
// 层只读赋值不副作用。currentMail 定义在后, TDZ 处理
// 同成就。
const buildMailSkinData = () => {
  let store = null;
  try { store = currentMail(); } catch { /* 初始化未完 */ }
  const idParam = Number(params.get("skinmail"));
  return mailSkinData({
    store, tables: configTables,
    selectedId: idParam > 0 ? idParam : null,
  });
};
// 好友覆盖层数据: 真实 FriendStore (回放/live) + 附近
// 列表 (GlobalStore sys26/44) + 配置表 (仇人场景名);
// ?skinfriendtab=0..5 选页签 (旧 open 缺省 0 好友),
// 无数据时空列表如实呈现; 旧 open/切页签拉列表与
// 添加/删除/同意等属交互层, 覆盖层只读赋值。
// currentFriends/currentGlobal 定义在后, TDZ 同邮件。
const buildFriendSkinData = () => {
  let store = null, nearList = [];
  try {
    store = currentFriends();
    nearList = currentGlobal()?.nearPlayerList ?? [];
  } catch { /* 初始化未完 */ }
  const tabParam = Number(params.get("skinfriendtab"));
  return friendSkinData({
    store, nearList, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam < 6 ? tabParam : 0,
  });
};
// 组队覆盖层数据: 真实 TeamStore (回放/live) + 附近
// 玩家 (GlobalStore sys26/44) + 在线好友 (FriendStore
// 按旧 setFriendList 派生) + 配置表 (成员场景名);
// ?skinteamtab=0..3 选页签 (旧 open 缺省 0 我的队伍),
// 无数据时空列表如实呈现; 旧 open/切页签拉列表与
// 添加/踢人/退队/申请/邀请/开关点击属交互层, 覆盖
// 层只读赋值。currentTeam/currentFriends/currentGlobal
// 定义在后, TDZ 同好友。
const buildTeamSkinData = () => {
  let store = null, nearPlayerList = [], friendStore = null;
  try {
    store = currentTeam();
    nearPlayerList = currentGlobal()?.nearPlayerList ?? [];
    friendStore = currentFriends();
  } catch { /* 初始化未完 */ }
  const tabParam = Number(params.get("skinteamtab"));
  return teamSkinData({
    store, nearPlayerList, friendStore, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam < 4 ? tabParam : 0,
  });
};
// 行会覆盖层数据: 真实 GuildStore (回放/live) + 配置表
// (建筑/日志模板) + ShopStore 只透出显形 (gp_5 商品项
// 未核不赋值); ?skinguildtab=0..5 选页签 (旧 open 缺省
// 0 行会信息), 无数据时空列表如实呈现; 自己贡献
// propSet.getGuildDevote 来源未核, myDevote 不喂
// (赋值层显形不冒充); 旧 open/切页签拉数据与审批/
// 捐献/升级/宣战/购买点击属交互层, 覆盖层只读赋值。
// currentGuild/currentShop 定义在后, TDZ 同组队。
const buildGuildSkinData = () => {
  let store = null, shopStore = null;
  try {
    store = currentGuild();
    shopStore = currentShop();
  } catch { /* 初始化未完 */ }
  const tabParam = Number(params.get("skinguildtab"));
  return guildSkinData({
    store, tables: configTables, shopStore,
    tabIndex: tabParam >= 0 && tabParam < 6 ? tabParam : 0,
  });
};
// 背包覆盖层数据: 真实 BagStore (回放/live) + 配置表
// + 自己实体货币/职业 + 已穿戴 (升箭头无穿戴判定);
// ?skinbagtab=0..2 选页签 (旧 open 缺省 1 装备), 无
// 数据空格如实呈现; 开服天数/withdraw ratio/isRedDot
// 条件未核不喂 (赋值层计数显形); 旧 open/切页签/
// 整理/双击使用/拖拽/仓库回收转换点击属交互层,
// 覆盖层只读赋值。currentBag/currentEquip 定义在
// 后, TDZ 同行会。
const buildBagSkinData = () => {
  let store = null, equip = null, self = null;
  try {
    store = currentBag();
    equip = currentEquip();
    self = entityScene?.store?.self ?? null;
  } catch { /* 初始化未完 */ }
  const tabParam = params.has("skinbagtab")
    ? Number(params.get("skinbagtab")) : 1;
  const props = self?.props;
  return bagSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam < 3 ? tabParam : 1,
    money: props ? {
      notBindCoin: props.get(PROP.AP_NOT_BIND_COIN) ?? 0,
      bindCoin: props.get(PROP.AP_BIND_COIN) ?? 0,
      notBindYuanBao: props.get(PROP.AP_NOT_BIND_YUANBAO) ?? 0,
      bindYuanBao: props.get(PROP.AP_BIND_YUANBAO) ?? 0,
    } : null,
    job: props?.get(PROP.AP_JOB) ?? null,
    equippedByPos: equip
      ? (pos) => equip.byPos(pos) : null,
  });
};
// 仓库覆盖层数据: 真实 WarehouseStore (回放/live) +
// 配置表 + 自己职业; ?skinwarehousetab=0..4 选页签
// (旧 open 复位 0), 无数据无格如实呈现; VIP 等级
// (VipData.getMyVipLv) 未接线不喂 (锁格未知计数
// 显形), 存取勾选取仓库面板 UI 态; 旧 open 拉
// 23/1+同开背包/切页签/整理/存取点击属交互层,
// 覆盖层只读赋值。currentWarehouse/warehouseUi
// 定义在后, TDZ 同背包。
const buildWarehouseSkinData = () => {
  let store = null, self = null, saveSelect = false;
  try {
    store = currentWarehouse();
    self = entityScene?.store?.self ?? null;
    saveSelect = !!warehouseUi.saveSelect;
  } catch { /* 初始化未完 */ }
  const tabParam = params.has("skinwarehousetab")
    ? Number(params.get("skinwarehousetab")) : 0;
  return warehouseSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam < 5 ? tabParam : 0,
    job: self?.props?.get(PROP.AP_JOB) ?? null,
    saveSelect,
  });
};
// 商店覆盖层数据: 真实 ShopStore (回放/live) +
// 配置表 + 自己货币/行会等级; ?skinshoptype=
// 选商店类型 (缺省商店面板 UI/Store 当前/1),
// ?skinshoptab=0..6 选页签下标 (缺省按商店
// 面板 UI/Store 当前页签, 首个页签走 open
// 标题语义), 无数据空列表如实呈现; 页签渠道
// 服过滤/banner 倒计时未接线显形, 旧 open 拉
// 12/1/切页签/购买/批量窗/兑换点击属交互层,
// 覆盖层只读赋值。currentShop/shopUi/
// wireShopTables 定义在后, TDZ 同仓库。
const buildShopSkinData = () => {
  let store = null, self = null, uiType = null,
    uiTab = null;
  try {
    store = currentShop();
    self = entityScene?.store?.self ?? null;
    uiType = shopUi.shopType;
    uiTab = shopUi.shopSmallType;
    wireShopTables();
  } catch { /* 初始化未完 */ }
  const typeParam = Number(params.get("skinshoptype"));
  const shopType = typeParam > 0 ? typeParam
    : uiType ?? store?.shopType ?? 1;
  let tabIndex = null;
  if (params.has("skinshoptab")) {
    const n = Number(params.get("skinshoptab"));
    tabIndex = n >= 0 && n < 16 ? n : 0;
  } else {
    const small = uiTab ?? (store?.shopType === shopType
      ? store.shopSmallType : null);
    const tags = configTables?.shopTagRows(shopType) ?? [];
    const idx = tags.findIndex((r) => r.Tabshop === small);
    tabIndex = idx > 0 ? idx : null;
  }
  const props = self?.props;
  return shopSkinData({
    store, tables: configTables, shopType, tabIndex,
    money: props ? {
      bindCoin: props.get(PROP.AP_BIND_COIN) ?? 0,
      bindYuanBao: props.get(PROP.AP_BIND_YUANBAO) ?? 0,
      notBindYuanBao:
        props.get(PROP.AP_NOT_BIND_YUANBAO) ?? 0,
      guildDevote: props.get(PROP.AP_GUILD_CON) ?? 0,
      activity: props.get(PROP.AP_VALUE) ?? 0,
    } : null,
    guildLevel: props?.get(PROP.PROP_GUILD_LEVEL) ?? 0,
  });
};
// 角色覆盖层数据: 真实自己实体 + EquipStore
// (回放/live) + 配置表; ?skinrolemain=0..5/
// ?skinrolesub= 选主/子页签 (旧 open 缺省 0/0
// 装备面板+属性面板), 其余子面板未做显形;
// sectionOpenDay/serverAlias 来源未接线不喂
// (页签过滤/内功/状态行计数显形), 旧 open 发
// 51/1/切页签/双击脱下属交互层, 覆盖层只读
// 赋值。currentEquip 定义在后, TDZ 同商店。
const buildRoleSkinData = () => {
  let equip = null, self = null;
  try {
    equip = currentEquip();
    self = entityScene?.store?.self ?? null;
  } catch { /* 初始化未完 */ }
  const mainParam = Number(params.get("skinrolemain"));
  const subParam = Number(params.get("skinrolesub"));
  return roleSkinData({
    self, equip, tables: configTables,
    main: mainParam >= 0 && mainParam < 6
      ? mainParam : 0,
    sub: subParam >= 0 && subParam < 8 ? subParam : 0,
  });
};
// 称号覆盖层数据: 真实 TitleStore (回放/live)
// + 配置表 + 佩戴 id; ?skintitletrack=custom
// 选个性称号 (TitleViewSkin2, 缺省普通
// TitleViewSkin), 展开/勾选缺省同佩戴项
// (旧 init curr 初值); 旧 init 发 54/1·3/
// 点展开/点勾选佩戴属交互层, 覆盖层只读
// 赋值。currentTitles/wornTitleIds 定义在
// 后, TDZ 同角色。
const buildTitleSkinData = () => {
  let store = null, worn = {};
  try {
    store = currentTitles();
    worn = wornTitleIds();
    wireTitleTables();
  } catch { /* 初始化未完 */ }
  const track = params.get("skintitletrack") === "custom"
    ? "custom" : "title";
  return titleSkinData({
    store, tables: configTables, track,
    wornId: worn[track] ?? 0,
  });
};
// 强化覆盖层数据: 真实 StrengthenStore (回放/
// live) + 配置表 + 余额 (背包物品数/四货币
// 属性, 旧 MPDpiB 分发; 其余 type 未接线记
// 未知显形); 选中部位旧 updateData 现算
// (最低 lv), MC 瞬态不模拟取稳态; 旧点击
// 强化/获取道具/hover tips 属交互层, 覆盖
// 层只读赋值。currentStrengthen/currentBag
// 定义在后, TDZ 同称号。
const buildStrengthenSkinData = () => {
  let store = null, bag = null, self = null;
  try {
    store = currentStrengthen();
    bag = currentBag();
    self = entityScene?.store?.self ?? null;
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const money = props ? {
    1: props.get(PROP.AP_NOT_BIND_COIN) ?? 0,
    2: props.get(PROP.AP_BIND_COIN) ?? 0,
    3: props.get(PROP.AP_BIND_YUANBAO) ?? 0,
    4: props.get(PROP.AP_NOT_BIND_YUANBAO) ?? 0,
  } : null;
  return strengthenSkinData({
    store, tables: configTables,
    balanceFor: (type, id) => type === 0
      ? (bag ? bag.countByItemId.get(id) ?? 0 : null)
      : money?.[type] ?? null,
  });
};
// 时装覆盖层数据: 真实 FashionStore (回放/
// live) + 配置表 + 余额 (背包物品数/四货币
// 属性, 旧 MPDpiB 分发; 其余 type 未接线记
// 未知显形); ?skintab=0|1|2 选页签 (缺省 0,
// 旧 initView _curIndex), 选中旧 setOpenIndex
// 现算 (佩戴行/openId), 点击选中/激活/佩戴/
// 升级/动作预览属交互层, 覆盖层只读赋值。
// currentFashions/currentBag 定义在后, TDZ
// 同强化。
const buildFashionSkinData = () => {
  let store = null, bag = null, self = null;
  try {
    store = currentFashions();
    bag = currentBag();
    self = entityScene?.store?.self ?? null;
    wireFashionTables();
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const money = props ? {
    1: props.get(PROP.AP_NOT_BIND_COIN) ?? 0,
    2: props.get(PROP.AP_BIND_COIN) ?? 0,
    3: props.get(PROP.AP_BIND_YUANBAO) ?? 0,
    4: props.get(PROP.AP_NOT_BIND_YUANBAO) ?? 0,
  } : null;
  const tabParam = Number(params.get("skintab"));
  return fashionSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam < 3
      ? tabParam : 0,
    balanceFor: (type, id) => type === 0
      ? (bag ? bag.countByItemId.get(id) ?? 0 : null)
      : money?.[type] ?? null,
  });
};
// 祝福覆盖层数据: 真实祝福值 (属性84) +
// 配置表 + 背包祝福油数 + 转生 (VIP 未接线
// 透出 null, 自动资格只判转生同祝福面板);
// 单次/自动发包属交互层, 覆盖层只读赋值。
// currentBless/blessBag/blessUi 定义在后,
// TDZ 同强化。
const buildBlessSkinData = () => {
  let store = null, self = null, itemCount = null;
  let autoOn = false;
  try {
    store = currentBless();
    self = entityScene?.store?.self ?? null;
    itemCount = blessBag() ? blessItemCount() : null;
    autoOn = blessUi.autoTimer != null;
    wireBlessTables();
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  return blessSkinData({
    store, tables: configTables,
    blessValue: props?.get(PROP.AP_ZJ_VALUE) ?? null,
    itemCount,
    circle: props?.get(PROP.AP_ACTOR_CIRCLE) ?? null,
    autoOn,
  });
};
// 转生覆盖层数据: 真实转生/等级属性 +
// CircleLevel 配置表 + 背包/货币余额 (同
// 转生面板 balanceFor 口径) + 开服天数
// (sys26 未下发透出 null); 转生发包/兑换窗
// 属交互层, 覆盖层只读赋值。circleBag/
// currentGlobal 定义在后, TDZ 同祝福。
const buildCircleSkinData = () => {
  let self = null, bag = null, sectionOpenDay = null;
  try {
    self = entityScene?.store?.self ?? null;
    bag = circleBag();
    const g = currentGlobal();
    sectionOpenDay = g?.loaded[28]
      ? g.sectionOpenDay : null;
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const exp = props
    ? Number((BigInt(prop(PROP.AP_EXP_H) ?? 0) << 32n)
        | BigInt((prop(PROP.AP_EXP_L) ?? 0) >>> 0))
    : null;
  return circleSkinData({
    tables: configTables,
    circle: prop(PROP.AP_ACTOR_CIRCLE),
    level: prop(PROP.AP_LEVEL),
    sectionOpenDay,
    balanceFor: (type, id) => {
      if (!props) return null;
      if (type === 0) return bag?.countByItemId.get(id) ?? 0;
      if (type === 1) return prop(PROP.AP_NOT_BIND_COIN);
      if (type === 2) return prop(PROP.AP_BIND_COIN);
      if (type === 3) return prop(PROP.AP_BIND_YUANBAO);
      if (type === 4) return prop(PROP.AP_NOT_BIND_YUANBAO);
      if (type === 5) return exp;
      return null;
    },
  });
};
// 经脉覆盖层数据: 真实经脉等级 (属性105) +
// 转生属性 + MeridiansConfig 配置表 +
// 背包/货币余额 (同转生面板 balanceFor
// 口径) + 开服天数 (sys26 未下发透出
// null, 内功开放判定未知); 升级发包/获取
// 途径窗/内功组开关属交互层, 覆盖层只读
// 赋值。circleBag/currentGlobal 定义在后,
// TDZ 同转生。
const buildMeridianSkinData = () => {
  let self = null, bag = null, sectionOpenDay = null;
  try {
    self = entityScene?.store?.self ?? null;
    bag = circleBag();
    const g = currentGlobal();
    sectionOpenDay = g?.loaded[28]
      ? g.sectionOpenDay : null;
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const exp = props
    ? Number((BigInt(prop(PROP.AP_EXP_H) ?? 0) << 32n)
        | BigInt((prop(PROP.AP_EXP_L) ?? 0) >>> 0))
    : null;
  return meridianSkinData({
    tables: configTables,
    level: prop(PROP.PROP_MERIDIANS_LEVEL),
    circle: prop(PROP.AP_ACTOR_CIRCLE),
    sectionOpenDay,
    balanceFor: (type, id) => {
      if (!props) return null;
      if (type === 0) return bag?.countByItemId.get(id) ?? 0;
      if (type === 1) return prop(PROP.AP_NOT_BIND_COIN);
      if (type === 2) return prop(PROP.AP_BIND_COIN);
      if (type === 3) return prop(PROP.AP_BIND_YUANBAO);
      if (type === 4) return prop(PROP.AP_NOT_BIND_YUANBAO);
      if (type === 5) return exp;
      return null;
    },
  });
};
// 技能覆盖层数据: 真实已学技能 (5/1 列表
// + self.skills 5/2 更新合并) + 职业/等级/
// 转生/经脉/绑金属性 + SkillConf/
// SkillsLevelConf 配置表 + 背包物品数 +
// 快捷键位 (SettingStore.getSkillKey) +
// 开放判定 (sys26 checkOpen, 未下发时只判
// zsLevel/ngLevel); ?skintype=1 通用页。
// 升级发包/快捷设置/拖拽/tips 属交互层,
// 覆盖层只读赋值。replay/live/circleBag/
// currentGlobal/currentSetting 定义在后,
// TDZ 同经脉。
const buildSkillSkinData = () => {
  let self = null, bag = null, learned = null;
  let setting = null, globalData = null;
  try {
    self = entityScene?.store?.self ?? null;
    bag = circleBag();
    setting = currentSetting();
    globalData = currentGlobal();
    const base = replay ? replay.skills
      : (live?.transport?.session?.skills ?? []);
    const byId = new Map();
    for (const sk of base ?? [])
      if (sk?.skillId) byId.set(sk.skillId, sk);
    for (const sk of self?.skills?.values() ?? [])
      if (sk?.skillId) byId.set(sk.skillId, sk);
    learned = [...byId.values()];
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const job = prop(PROP.AP_JOB);
  const level = prop(PROP.AP_LEVEL);
  const circle = prop(PROP.AP_ACTOR_CIRCLE);
  const meridians = prop(PROP.PROP_MERIDIANS_LEVEL);
  return skillSkinData({
    tables: configTables,
    type: params.get("skintype") === "1" ? 1 : 0,
    job, level, circle, meridians,
    bindCoin: prop(PROP.AP_BIND_COIN),
    itemCountFor: (id) =>
      bag?.countByItemId.get(id) ?? 0,
    learned: job == null ? null : learned,
    skillKeyFor: (id) =>
      setting?.getSkillKey(id) ?? -1,
    checkOpen: (cond) => {
      if (!cond) return true;
      if (globalData)
        return globalData.checkOpen(cond, {
          level, zsLevel: circle,
          meridiansLevel: meridians,
          sectionOpenDay: globalData.loaded[28]
            ? globalData.sectionOpenDay : null });
      if (Object.keys(cond).some(
          (k) => k !== "zsLevel" && k !== "ngLevel"))
        return null;
      if (cond.zsLevel && circle == null) return null;
      if (cond.ngLevel && meridians == null)
        return null;
      return (!cond.zsLevel || circle >= cond.zsLevel)
        && (!cond.ngLevel
          || meridians >= cond.ngLevel);
    },
  });
};
// 神魔覆盖层数据: 真实 GhostStore (31/1
// 等级/祝福) + demons 四表配置 + 转生/
// 背包结晶数/余额 (同转生 balanceFor
// 口径) + 开服天数 (sys26 未下发透出
// null) + 元宝代替勾选/自动中 pos
// (ghostUi); ?skintab=0-3 选页签 (缺省
// 0 神魔之体, 旧 open selectIdx=0)。
// 修炼/自动发包/获取途径窗属交互层,
// 覆盖层只读赋值。currentGhost/ghostBag/
// ghostUi/wireGhostTables 定义在后,
// TDZ 同技能。
const buildGhostSkinData = () => {
  let store = null, bag = null, self = null;
  let sectionOpenDay = null, checkYes = false;
  let autoPos = null;
  try {
    store = currentGhost();
    bag = ghostBag();
    self = entityScene?.store?.self ?? null;
    const g = currentGlobal();
    sectionOpenDay = g?.loaded[28]
      ? g.sectionOpenDay : null;
    checkYes = ghostUi.useYuanbao;
    autoPos = ghostUi.auto?.pos ?? null;
    wireGhostTables();
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const tabParam = Number(params.get("skintab"));
  return ghostSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam <= 3
      ? tabParam : 0,
    circle: prop(PROP.AP_ACTOR_CIRCLE),
    itemCount: bag
      ? bag.countByItemId.get(GHOST_ITEM_ID) ?? 0
      : null,
    balanceFor: (type, id) => {
      if (!props && type !== 0) return null;
      if (type === 0)
        return bag ? bag.countByItemId.get(id) ?? 0
          : null;
      if (type === 1) return prop(PROP.AP_NOT_BIND_COIN);
      if (type === 2) return prop(PROP.AP_BIND_COIN);
      if (type === 3) return prop(PROP.AP_BIND_YUANBAO);
      if (type === 4)
        return prop(PROP.AP_NOT_BIND_YUANBAO);
      return null;
    },
    sectionOpenDay, checkYes, autoPos,
  });
};
// 兵魂覆盖层数据: 真实 SoldierSoulStore
// (58/1 阶/星/级/洗炼串) + soul 七表配置
// + 余额 (同神魔 balanceFor 口径) + 转生/
// 等级/开服天数开放条件; ?skintab=0-3 选
// 视图页签 (缺省 0 升阶, 旧 open
// lastIndex=0), ?skinweapon=1-4 选武器
// (缺省 1), ?skinreplace=<idx,...> 替代
// 材料勾选。升阶/升星/洗炼发包/获取途径
// 窗属交互层, 覆盖层只读赋值。
// currentSouls/ghostBag/wireSoulTables
// 定义在后, TDZ 同神魔。
const buildSoldierSoulSkinData = () => {
  let store = null, bag = null, self = null;
  let sectionOpenDay = null, globalData = null;
  try {
    store = currentSouls();
    bag = ghostBag();
    self = entityScene?.store?.self ?? null;
    globalData = currentGlobal();
    sectionOpenDay = globalData?.loaded[28]
      ? globalData.sectionOpenDay : null;
    wireSoulTables();
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const level = prop(PROP.AP_LEVEL);
  const circle = prop(PROP.AP_ACTOR_CIRCLE);
  const tabParam = Number(params.get("skintab"));
  const weaponParam = Number(
    params.get("skinweapon"));
  return soldierSoulSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam <= 3
      ? tabParam : 0,
    weaponIndex: weaponParam >= 1
      && weaponParam <= 4 ? weaponParam - 1 : 0,
    level, circle, sectionOpenDay,
    checkOpen: globalData
      ? (cond) => globalData.checkOpen(cond, {
          level, zsLevel: circle,
          sectionOpenDay })
      : null,
    balanceFor: (type, id) => {
      if (!props && type !== 0) return null;
      if (type === 0)
        return bag ? bag.countByItemId.get(id) ?? 0
          : null;
      if (type === 1) return prop(PROP.AP_NOT_BIND_COIN);
      if (type === 2) return prop(PROP.AP_BIND_COIN);
      if (type === 3) return prop(PROP.AP_BIND_YUANBAO);
      if (type === 4)
        return prop(PROP.AP_NOT_BIND_YUANBAO);
      return null;
    },
    checkedReplaceIdx: (params.get("skinreplace")
      ?? "").split(",").map(Number)
      .filter((n) => n > 0),
  });
};
// 任务覆盖层数据: 真实 TaskStore (6/1
// 全量) + TaskDisplay/ActivityPrompt/
// LevelUpExp 配置 + 自己等级/经验 +
// 持有数 (同神魔 balanceFor 口径) +
// 队伍成员/队长/允许组队 (TeamStore) +
// 活动开放条件 (GlobalStore.checkOpen);
// ?skintab=0 任务页/1 队伍页/2 接任务窗
// (缺省 0, 旧 open btnSelect=1),
// ?skininfo=<taskID>:<taskState> 选接
// 任务窗目标 (缺省首行), ?skinfold=1
// 收起态。点任务传送/交任务/邀请属
// 交互层, 覆盖层只读赋值。currentTasks/
// currentTeam 定义在后, TDZ 同神魔。
const buildTaskSkinData = () => {
  let store = null, bag = null, self = null;
  let team = null, globalData = null;
  try {
    store = currentTasks();
    team = currentTeam();
    bag = ghostBag();
    self = entityScene?.store?.self ?? null;
    globalData = currentGlobal();
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const level = prop(PROP.AP_LEVEL);
  const exp = props
    ? Number((BigInt(prop(PROP.AP_EXP_H) ?? 0) << 32n)
        | BigInt((prop(PROP.AP_EXP_L) ?? 0) >>> 0))
    : null;
  const tabParam = Number(params.get("skintab"));
  const infoParam = (params.get("skininfo") ?? "")
    .split(":").map(Number);
  return taskSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam <= 2
      ? tabParam : 0,
    unfolded: params.get("skinfold") !== "1",
    level, exp,
    balanceFor: (type, id) => {
      if (!props && type !== 0) return null;
      if (type === 0)
        return bag ? bag.countByItemId.get(id) ?? 0
          : null;
      if (type === 1) return prop(PROP.AP_NOT_BIND_COIN);
      if (type === 2) return prop(PROP.AP_BIND_COIN);
      if (type === 3) return prop(PROP.AP_BIND_YUANBAO);
      if (type === 4)
        return prop(PROP.AP_NOT_BIND_YUANBAO);
      return null;
    },
    checkOpen: globalData
      ? (cond) => globalData.checkOpen(cond, {
          level,
          sectionOpenDay: globalData.loaded[28]
            ? globalData.sectionOpenDay : null })
      : null,
    teamMembers: team?.members ?? null,
    teamLeaderId: team?.leaderId ?? null,
    teamState: team?.autoTeam ?? null,
    infoTaskId: infoParam[0] > 0 ? infoParam[0] : null,
    infoTaskState: infoParam[1] > 0
      ? infoParam[1] : null,
  });
};
// 设置覆盖层数据: 真实 SettingStore
// (17/3 全量) + Basics/System/ItemSetting/
// Recycling/ItemType/SkillConf 配置 +
// 职业/已学技能/开服天数/特权态;
// ?skintab=0-6 选页签 (缺省 0 基础,
// 旧 open 无参), ?skinitemtype=<id>
// 物品下拉页 (缺省 0 全部)。vipLv 来源
// (VipData 位图折算) 未接线不喂, 回收
// VipLV 遮罩计数显形。勾选/滑杆/输入/
// 恢复默认发包属交互层, 覆盖层只读赋值。
// currentSetting/wireSettingTables 定义在
// 后, TDZ 同神魔。
const buildSettingSkinData = () => {
  let store = null, self = null;
  let globalData = null, learned = null;
  try {
    store = currentSetting();
    wireSettingTables();
    self = entityScene?.store?.self ?? null;
    globalData = currentGlobal();
    const base = replay ? replay.skills
      : (live?.transport?.session?.skills ?? []);
    const ids = new Set();
    for (const sk of base ?? [])
      if (sk?.skillId) ids.add(sk.skillId);
    for (const sk of self?.skills?.values() ?? [])
      if (sk?.skillId) ids.add(sk.skillId);
    learned = ids;
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const job = prop(PROP.AP_JOB);
  const level = prop(PROP.AP_LEVEL);
  const circle = prop(PROP.AP_ACTOR_CIRCLE);
  const sectionOpenDay = globalData?.loaded[28]
    ? globalData.sectionOpenDay : null;
  const tabParam = Number(params.get("skintab"));
  const typeParam = Number(
    params.get("skinitemtype"));
  return settingSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam <= 6
      ? tabParam : 0,
    job,
    hasSkill: job == null ? null
      : (id) => learned?.has(id) ?? false,
    isMobile: false,
    sectionOpenDay,
    itemType: typeParam > 0 ? typeParam : 0,
    checkOpen: globalData
      ? (cond) => globalData.checkOpen(cond, {
          level, zsLevel: circle,
          sectionOpenDay })
      : null,
    recoverState: prop(
      PROP.AP_ACTOR_RECOVERSTATE),
  });
};
// 聊天覆盖层数据: 真实 ChatStore (9/1
// 分频道+综合流); ?skintab=0-6 选
// ChatWinView 七页签 (缺省 0 全部, 旧
// open 复位), =7 主界面 ChatView 综合
// 流, ?skinchannel=0-4 覆盖发送菜单
// (缺省按旧 getChatMenuId 推导/main
// 初值附近)。发送/勾选/菜单表情开合
// 属交互层, 覆盖层只读赋值。
// currentChat 定义在后, TDZ 同神魔。
const buildChatSkinData = () => {
  let store = null;
  try { store = currentChat(); }
  catch { /* 初始化未完 */ }
  const tabParam = Number(params.get("skintab"));
  const chanParam = params.get("skinchannel");
  return chatSkinData({
    store,
    view: tabParam === 7 ? "main" : "win",
    tabIndex: tabParam >= 0 && tabParam <= 6
      ? tabParam : 0,
    channelIndex: chanParam == null
      ? null : Number(chanParam),
  });
};
// Boss 覆盖层数据: 真实 BossStore (49/1
// bossList) + BossConfig 等配置;
// ?skintab=0-5 选页签下标 (缺省 0, 旧
// open curIndex 初值; 页签集合随 bossList
// 与等级门槛), ?skinserial=<serial>
// 选中详情 (缺省页签首行; magic 点行/
// personal 详情同跟随, magic txt_trans
// 仍首行次数怪癖)。magic/personal
// 子窗赋值已接 (等级/转生取自己属性,
// personal 页签真实 pidlevel999 恒不出,
// 赋值路径靠 check boss=sample5 合成
// 等级999 与单测覆盖)。
// 点页签/点行/前往发包属交互层, 覆盖层
// 只读赋值不发 49/1。currentBoss/
// wireBossTables 定义在后, TDZ 同神魔。
const buildBossSkinData = () => {
  let store = null, self = null;
  let globalData = null;
  try {
    store = currentBoss();
    wireBossTables();
    self = entityScene?.store?.self ?? null;
    globalData = currentGlobal();
  } catch { /* 初始化未完 */ }
  const tabParam = Number(params.get("skintab"));
  const serialParam = Number(
    params.get("skinserial"));
  return bossSkinData({
    store, tables: configTables,
    tabIndex: tabParam >= 0 && tabParam <= 5
      ? tabParam : 0,
    bossId: serialParam > 0 ? serialParam : null,
    level: self?.props?.get(PROP.AP_LEVEL) ?? null,
    reborn: self?.props?.get(PROP.AP_ACTOR_CIRCLE)
      ?? null,
    nowMs: Date.now(),
    sectionOpenDay: globalData?.loaded[28]
      ? globalData.sectionOpenDay : null,
  });
};
// 私人交易覆盖层数据: 真实
// PrivateDealsStore (sys13 邀请/双方
// 格/货币/锁定) + StdItems/
// NumericalIcon/taxconfig 配置;
// ?skintab=1 邀请同意窗
// IsAgreeTransPanel (缺省 0 主窗
// PrivateDealsWinSkin), ?skinsendname=
// <名> 发起等待态 (旧 open sendName
// 参数, 覆盖层只读不发 13/1)。自己
// 名/转生/等级取实体属性 (旧
// getPlayerRoleInfo)。发起/同意/
// 锁定/确认/拖拽属交互层, 覆盖层
// 只读赋值不发包。currentDeals/
// wireDealsTables 定义在后, TDZ
// 同 Boss。
const buildPrivateDealsSkinData = () => {
  let store = null, self = null;
  try {
    store = currentDeals();
    wireDealsTables();
    self = entityScene?.store?.self ?? null;
  } catch { /* 初始化未完 */ }
  return privateDealsSkinData({
    store, tables: configTables,
    view: params.get("skintab") === "1"
      ? "agree" : "win",
    selfInfo: self?.name ? {
      name: self.name,
      circle: self.props?.get(
        PROP.AP_ACTOR_CIRCLE) ?? 0,
      level: self.props?.get(PROP.AP_LEVEL)
        ?? 0,
    } : null,
    sendName: params.get("skinsendname")
      ?? "",
  });
};
// 圣宠覆盖层数据: 真实 PetSettingStore
// (sys35 peiTypeList) + lootPetConfig
// 代表行; ?skintab=<序号> 选宠物 (缺省
// 0, 旧 init selectedIndex=0; 越界赋值
// 层计数显形)。serverTime 取
// globalData (loaded[8]), pickUpPet 取
// 自己属性 AP_PICKUPPET, 取不到透出
// null 计数不编造。他人版 view="other"
// 数据源 otherPlayerEquips.peiInfo
// 切片未接 (无他人装备 store), 覆盖层
// 只接自己版, 赋值层 other 已单测+
// check rolepet=sample3 覆盖。打开拉
// 35/1/展示切换发 35/2 属交互层, 覆盖
// 层只读不发包。currentPetSetting/
// wirePetTables/currentGlobal 定义在后,
// TDZ 同 Boss。
const buildRolePetSkinData = () => {
  let store = null, self = null;
  let globalData = null;
  try {
    store = currentPetSetting();
    wirePetTables();
    self = entityScene?.store?.self ?? null;
    globalData = currentGlobal();
  } catch { /* 初始化未完 */ }
  const tabParam = Number(params.get("skintab"));
  return rolePetSkinData({
    store, tables: configTables,
    selectedIndex: Number.isInteger(tabParam)
      && tabParam >= 0 ? tabParam : 0,
    serverTimeMs: globalData?.loaded?.[8]
      ? globalData.serverTimeMs() : null,
    pickUpPet: self?.props?.get(
      PROP.AP_PICKUPPET) ?? null,
  });
};
// 规则覆盖层数据: 真实 RuleConf
// (configTables.ruleRow) + open 入参
// 样本: ?skinrule=<id> 查表 (缺省 1,
// 旧各入口 ruleId 样本), ?skindesc=
// <文案> 直给 desc (id 假值才走
// desc, 同旧 RuleView.open; 两参
// 同给时 skinrule 须显式给 0 才走
// desc)。配置未加载时 tables=null
// 计数显形, 500ms 签名重建等配置
// 到达后自动补上。打开判重/滚动
// 复位属交互层, 覆盖层只读。
const buildRuleSkinData = () => {
  const desc = params.get("skindesc");
  const idParam = params.get("skinrule");
  const id = idParam == null
    ? (desc ? 0 : 1) : Number(idParam);
  return ruleSkinData({
    tables: configTables,
    id: Number.isFinite(id) ? id : 0,
    desc: desc ?? null,
  });
};
// 交易行覆盖层数据: 真实
// TradeLineStore (sys27) + 配置
// + 自己非绑元宝/职业 (额度
// getTradeQuota 未接线传 null,
// 真实 edition Button=0 恒
// 无限制不依赖); ?skintab=0..3
// 选页签 (缺省 0 购买, 旧 open
// idx 缺省 0), ?skinbuytab=
// 购买分类 (旧 idx2 缺省 0)。
// 出售页已拖入物品/价格属交互
// 态切片无数据源, 空格+空价
// 同旧 open 态。open 拉 27/1
// 等发包属交互层, 覆盖层只读
// 不发包。currentTradeLine 定义
// 在后, TDZ 同 4366。
const buildTradeLineSkinData = () => {
  let store = null, self = null;
  try {
    store = currentTradeLine();
    self = entityScene?.store?.self ?? null;
    wireTradeTables();
  } catch { /* 初始化未完 */ }
  const tabParam = Number(params.get("skintab"));
  const buyParam = Number(
    params.get("skinbuytab"));
  const props = self?.props;
  return tradeLineSkinData({
    store, tables: configTables,
    tabIndex: Number.isInteger(tabParam)
      && tabParam >= 0 && tabParam < 4
      ? tabParam : 0,
    buyTabIndex: Number.isInteger(buyParam)
      && buyParam >= 0 ? buyParam : 0,
    notBindYuanBao: props
      ? props.get(PROP.AP_NOT_BIND_YUANBAO) ?? 0
      : null,
    job: props?.get(PROP.AP_JOB) ?? null,
    nowMs: Date.now(),
  });
};
// 副本覆盖层数据: 真实
// FubenStore (sys20) +
// ActivityStore (sys25
// currentActId/排行/宝箱) +
// 活动配置; 分支由
// currentActId 类型决定同旧
// updateActId, 无页签参数。
// 跨服标记 ubnV.ihUJ 切片未
// 接线传 null 计数显形 (沙巴克
// 分支 live 不触发); 手机锚点
// ?mobile=1; mapID 取 live
// session.map (回放 null 计数)。
// 点击发包属交互层, 覆盖层
// 只读不发包。currentFuben/
// currentActivity 定义在后,
// TDZ 同交易行。
const buildFubenSkinData = () => {
  let fuben = null, activity = null;
  let mapID = null;
  try {
    fuben = currentFuben();
    activity = currentActivity();
    wireFubenTables();
    wireActivityTables();
    mapID = live?.transport?.session?.map
      ?.mapID ?? null;
  } catch { /* 初始化未完 */ }
  return fubenSkinData({
    fuben, activity,
    tables: configTables,
    mapID,
    isPhone: params.get("mobile") === "1",
    isCrossServer: null,
    nowMs: Date.now(),
  });
};
// 活动入口覆盖层数据: 真实
// ActivityStore (sys25) + 活动
// 配置 + 自己等级/转生 (实体
// 属性) + 开服天数/服务器时刻
// (sys26 global); vip/官阶/
// 神魔/经脉开放条件输入未接线
// 传 null (真实 openParam/
// closelimit/通知只用 level/
// openDay, 需要时赋值层计数);
// ?skinact=<activityid> 旧
// open 入参定选中, ?skintab=
// 显式选中下标 (点选模拟);
// 水晶鉴定 appraisal 红点未
// 接线 (真实页签无 id3)。
// 点击发包属交互层, 覆盖层
// 只读不发包。currentActivity/
// currentGlobal 定义在后,
// TDZ 同副本。
const buildActivityCopiesSkinData = () => {
  let activity = null, self = null;
  let globalData = null;
  try {
    activity = currentActivity();
    self = entityScene?.store?.self ?? null;
    globalData = currentGlobal();
    wireActivityTables();
  } catch { /* 初始化未完 */ }
  const tabParam = params.get("skintab");
  const tabIndex = tabParam == null
    ? null : Number(tabParam);
  return activityCopiesSkinData({
    activity, tables: configTables,
    player: self ? {
      level: self.props.get(PROP.AP_LEVEL)
        ?? null,
      circle: self.props.get(
        PROP.AP_ACTOR_CIRCLE) ?? null,
      openDay: globalData?.loaded?.[28]
        ? globalData.sectionOpenDay : null,
      vip: null, office: null,
      ghostLevel: null, meridian: null,
    } : null,
    serverTimeMs: globalData?.loaded?.[8]
      ? globalData.serverTimeMs() : null,
    openActID: Number(params.get("skinact"))
      || 0,
    selectedIndex: Number.isInteger(tabIndex)
      && tabIndex >= 0 ? tabIndex : null,
  });
};
// 膜拜覆盖层数据: 真实
// WorshipMainConfig + ActivityStore
// times (actID 缺省 5, ?skinact=
// 覆盖同旧 open 入参) + GlobalStore
// rankList (26/65 type4 膜拜榜);
// gameMode 切片无数据源, ?gamemode=
// 样本注入 (1=单职业两项移位),
// 未给传 null 六项全显计数显形。
// open 发 26/65+25/2、膜拜发 25/1
// 属交互层, 覆盖层只读不发包。
// currentActivity/currentGlobal
// 定义在后, TDZ 同活动入口。
const buildWorshipSkinData = () => {
  let activity = null, globalData = null;
  try {
    activity = currentActivity();
    globalData = currentGlobal();
    wireActivityTables();
  } catch { /* 初始化未完 */ }
  return worshipSkinData({
    tables: configTables,
    activity,
    rankList: globalData?.rankList ?? null,
    actID: Number(params.get("skinact")) || null,
    gameMode: params.get("gamemode") != null
      ? Number(params.get("gamemode")) : null,
  });
};
// 排行榜覆盖层数据: 真实 RankStore
// dicRank (0/71) + RankConfig/
// ranktitleconfig/MonthCardConfig
// 配置表 + 自己等级/行会/开服天数;
// ?skintab= 选按钮下标 (旧点按钮
// 发 0/23 属交互层, 覆盖层只读
// dicRank 缓存不发包), ?skinpage=
// 页码, ?gamemode=1 单职业样本
// (gameMode/pfID 切片无数据源,
// 未给传 null 计数显形)。
// currentRank/currentGlobal 定义
// 在后, TDZ 同膜拜。
const buildRankSkinData = () => {
  let rank = null, globalData = null;
  let self = null;
  try {
    rank = currentRank();
    globalData = currentGlobal();
    self = entityScene?.store?.self
      ?? null;
  } catch { /* 初始化未完 */ }
  const btnIndex = Number(
    params.get("skintab")) || 0;
  const gameMode = params.get("gamemode")
      != null
    ? Number(params.get("gamemode")) : null;
  const type = rankTypeForBtn(
    btnIndex, gameMode);
  return rankSkinData({
    tables: configTables,
    entry: rank?.entry(type) ?? null,
    btnIndex,
    page: Number(params.get("skinpage"))
      || 1,
    gameMode,
    pfID: params.get("pfid") != null
      ? Number(params.get("pfid")) : null,
    level: self?.props.get(PROP.AP_LEVEL)
      ?? null,
    guildName: self
      ? (self.guildName ?? "") : null,
    sectionOpenDay: globalData?.loaded[28]
      ? globalData.sectionOpenDay : null,
  });
};
// 飞鞋覆盖层数据: 真实 FlyTable/
// FlyLevel 配置 + 自己等级/转生/
// 开服天数/飞鞋数 (PROP_ACTOR_
// FLYSHOES); ?skintab= 页签 id
// (旧 open 第一参, 缺省 1),
// ?skinpage= 目的地预选 id (旧
// open 第二参); 点目的地发 1/6
// 属交互层, 覆盖层只读不发包。
// currentGlobal 定义在后, TDZ
// 同排行榜。
const buildFlyShoesSkinData = () => {
  let globalData = null, self = null;
  try {
    globalData = currentGlobal();
    self = entityScene?.store?.self
      ?? null;
  } catch { /* 初始化未完 */ }
  return flyShoesSkinData({
    tables: configTables,
    selectedId: Number(
      params.get("skintab")) || null,
    selectedFlyId: Number(
      params.get("skinpage")) || null,
    level: self?.props.get(PROP.AP_LEVEL)
      ?? null,
    circle: self?.props.get(
      PROP.AP_ACTOR_CIRCLE) ?? null,
    sectionOpenDay: globalData?.loaded[28]
      ? globalData.sectionOpenDay : null,
    flyshoesCount: self?.props.get(
      PROP.PROP_ACTOR_FLYSHOES) ?? null,
  });
};
// VIP 覆盖层数据: 真实 MonthCard-
// Config/privilegeLevelConfig 配置
// + 自己 AP_VIP_TYPE 位图/等级/
// 转生/元宝余额/背包特权令数 +
// 开服天数; ?skintab=0 福利页
// (缺省)/1 特权详情/2 获取道具
// 子窗皮肤, ?skinpage= 浏览档
// (模拟 prev/next, 旧 open 第一参
// 被覆写无效); 购买 26/61/充值窗/
// 获取窗点击属交互层, 覆盖层
// 只读不发包不打开外链。
// currentGlobal/currentBag 定义
// 在后, TDZ 同飞鞋。
const buildVipSkinData = () => {
  let globalData = null, self = null,
    bag = null;
  try {
    globalData = currentGlobal();
    bag = currentBag();
    self = entityScene?.store?.self
      ?? null;
  } catch { /* 初始化未完 */ }
  const props = self?.props;
  const money = props ? {
    1: props.get(PROP.AP_NOT_BIND_COIN)
      ?? 0,
    2: props.get(PROP.AP_BIND_COIN) ?? 0,
    3: props.get(PROP.AP_BIND_YUANBAO)
      ?? 0,
    4: props.get(PROP.AP_NOT_BIND_YUANBAO)
      ?? 0,
  } : null;
  const tabParam = params.get("skintab");
  return vipSkinData({
    tables: configTables,
    vipState: props?.get(PROP.AP_VIP_TYPE)
      ?? null,
    showLv: Number(
      params.get("skinpage")) || null,
    tab: tabParam === "1" ? "tq"
      : tabParam === "3" ? "advert"
      : "welfare",
    sectionOpenDay: globalData?.loaded[28]
      ? globalData.sectionOpenDay : null,
    level: props?.get(PROP.AP_LEVEL)
      ?? null,
    circle: props?.get(
      PROP.AP_ACTOR_CIRCLE) ?? null,
    notBindYuanBao: money?.[4] ?? null,
    bindYuanBao: money?.[3] ?? null,
    balanceFor: (type, id) => type === 0
      ? (bag ? bag.countByItemId.get(id)
          ?? 0 : null)
      : money?.[type] ?? null,
  });
};
// 累计在线覆盖层数据: 真实
// OnlineTimeRewardConfig 配置 +
// GlobalStore 26/85 状态
// (cumulativeOnlineData, 已解码
// 真实接线; 未下发如实未加载态)。
// 无真实状态时 ?skintab=0/1/2
// 选合成样本 (0=1900秒已领首档/
// 1=次日可领/2=全领), ?skinpage=
// 覆盖样本累计秒; 领取 26/71/
// 左右滚动属交互层, 覆盖层只读
// 不发包。currentGlobal 定义在
// 后, TDZ 同 VIP。
const buildCumulativeOnlineSkinData = () => {
  let globalData = null;
  try {
    globalData = currentGlobal();
  } catch { /* 初始化未完 */ }
  const real = globalData
    ?.cumulativeOnlineData ?? null;
  let state = real;
  if (!state && params.get("skintab") != null) {
    const tab = params.get("skintab");
    const secs = Number(
      params.get("skinpage")) || null;
    state = tab === "1"
      ? { time: secs ?? 1900, day: 2,
          received: 1, time2: Date.now() }
      : tab === "2"
        ? { time: secs ?? 12000, day: 2,
            received: 0b1111111 | (1 << 9),
            time2: Date.now() }
        : { time: secs ?? 1900, day: 1,
            received: 1, time2: Date.now() };
  }
  return cumulativeOnlineSkinData({
    tables: configTables,
    state, nowMs: Date.now(),
  });
};
// 捐献榜覆盖层数据: 真实
// Activity16Config 配置 +
// ActivityStore sys25 活动20
// info (已解码真实接线; 未下发
// 如实未加载态)。?skintab=0/1
// 选页签 (说明/排行); 无真实
// info 时 ?skinpage=0/1/2 合成
// 样本 (0=有排行我第2/1=空榜
// 占位未上榜/2=同1+捐献窗开
// 输入200); 发 25_2 拉取/捐献
// 25_1 属交互层, 覆盖层只读
// 不发包。currentActivity 定义
// 在后, TDZ 同膜拜。
const buildDonationRankSkinData = () => {
  let activity = null;
  try {
    activity = currentActivity();
    wireActivityTables();
  } catch { /* 初始化未完 */ }
  const real = activity
    ?.getActivityInfo?.(20) ?? null;
  let info = real;
  let donateOpen = false;
  let curInputNum = 0;
  if (!real && params.get("skinpage") != null) {
    const page = params.get("skinpage");
    if (page === "1" || page === "2") {
      info = { info: { myDonaTion: 0,
        myRanking: 0, item: [] } };
      donateOpen = page === "2";
      curInputNum = donateOpen ? 200 : 0;
    } else {
      info = { info: { myDonaTion: 5000,
        myRanking: 2, item: [
          { actorid: 101, value: 22900,
            name: "样本甲", idx: 1 },
          { actorid: 102, value: 5000,
            name: "样本乙", idx: 2 },
          { actorid: 103, value: 1000,
            name: "样本丙", idx: 3 }] } };
    }
  }
  return donationRankSkinData({
    tables: configTables,
    info,
    tabIndex: Number(params.get("skintab")) || 0,
    donateOpen, curInputNum,
  });
};
// 首充覆盖层数据: 真实 ActivityStore
// sys25 活动10003 info {sum,state}+
// redDot (已解码真实接线; 未下发如实
// 未加载态) + 自己职业; ?skintab=1-3
// 点选天 (缺省旧 open 红点选天逻辑);
// 无真实 info 时 ?skinpage=0/1/2 合成
// 样本 (0=红点第二天可领/1=三天已领
// 第一天/2=sum0 未达充值钮, 职业缺省
// 1); btnCharge 充值/btnGetGfit 发
// 25_1 属交互层, 覆盖层只读不发包。
const buildFirstChargeSkinData = () => {
  let activity = null, self = null;
  try {
    activity = currentActivity();
    wireActivityTables();
    self = entityScene?.store?.self ?? null;
  } catch { /* 初始化未完 */ }
  const real = activity
    ?.getActivityInfo?.(10003) ?? null;
  let info = real;
  let job = self?.props?.get(PROP.AP_JOB)
    ?? null;
  if (!real && params.get("skinpage") != null) {
    const page = params.get("skinpage");
    job = job ?? 1;
    info = page === "1"
      ? { info: { sum: 10, state: 0b111 },
          redDot: 0 }
      : page === "2"
      ? { info: { sum: 0, state: 0 },
          redDot: 0 }
      : { info: { sum: 10, state: 0 },
          redDot: 0b010 };
  }
  const tab = Number(params.get("skintab"));
  return firstChargeSkinData({
    tables: configTables,
    info, job,
    curDay: tab >= 1 && tab <= 3 ? tab : null,
  });
};
// 再充覆盖层数据: 真实 ActivityStore
// sys25 活动10274 info {sum,state}+
// redDot (已解码真实接线; 未下发如实
// 未加载态) + 自己职业; curDay 恒1
// 无天钮; 无真实 info 时
// ?skinpage=0/1/2 合成样本 (0=sum2
// 可领/1=sum2 已领/2=sum1 未达写死
// 门槛2 充值钮, 职业缺省 1);
// btnCharge 充值/btnGetGfit 发
// 25_1 属交互层, 覆盖层只读不发包。
const buildSecondChargeSkinData = () => {
  let activity = null, self = null;
  try {
    activity = currentActivity();
    wireActivityTables();
    self = entityScene?.store?.self ?? null;
  } catch { /* 初始化未完 */ }
  const real = activity
    ?.getActivityInfo?.(10274) ?? null;
  let info = real;
  let job = self?.props?.get(PROP.AP_JOB)
    ?? null;
  if (!real && params.get("skinpage") != null) {
    const page = params.get("skinpage");
    job = job ?? 1;
    info = page === "1"
      ? { info: { sum: 2, state: 0b001 },
          redDot: 0 }
      : page === "2"
      ? { info: { sum: 1, state: 0 },
          redDot: 0 }
      : { info: { sum: 2, state: 0 },
          redDot: 1 };
  }
  return secondChargeSkinData({
    tables: configTables,
    info, job,
  });
};
// 在线奖励覆盖层数据: 真实
// ActivityStore sys25 活动10408
// (类型10038) info {time,index}+
// endTime (已解码真实接线; 未下发
// 如实已结束态); nowSec 本地
// epoch 秒换算在线秒,
// serverTimeSec 取 GlobalStore
// (未下发 null 计数); 无真实
// info 时 ?skinpage=0/1/2 合成
// 样本 (0=index1 在线900 未达/
// 1=index1 在线1800 可领/
// 2=index7 已领完, endTime
// 合成 +1天); getBtn 发 25_1
// 属交互层, 覆盖层只读不发包。
const buildOnlineRewardsSkinData = () => {
  let activity = null, globalData = null;
  try {
    activity = currentActivity();
    wireActivityTables();
    globalData = currentGlobal();
  } catch { /* 初始化未完 */ }
  const nowSec = Math.floor(Date.now() / 1000);
  const serverTimeSec =
    globalData?.loaded?.[8]
      ? Math.floor(
          globalData.serverTimeMs() / 1000)
      : null;
  const real = activity
    ?.getActivityInfo?.(10408) ?? null;
  let info = real;
  if (!real && params.get("skinpage") != null) {
    const page = params.get("skinpage");
    const mk = (index, onlineSec) => ({
      info: { index,
        time: onlineSec - nowSec,
        timeRaw: onlineSec },
      endTime: (serverTimeSec ?? nowSec)
        + 90061,
      redDot: 0 });
    info = page === "1" ? mk(1, 1800)
      : page === "2" ? mk(7, 9999)
      : mk(1, 900);
  }
  return onlineRewardsSkinData({
    tables: configTables,
    info, nowSec,
    serverTimeSec: serverTimeSec
      ?? (info && !real ? nowSec : null),
  });
};
// 秘境打宝覆盖层数据: 真实
// ActivityStore 三分数 (25/15,
// 初值0 无下发标记) + 竞技
// deadline (25/6 子码10) +
// 当前 fubenID (已解码真实
// 接线); 无真实分数/deadline
// 时 ?skinpage=0/1/2 合成样本
// (0=分数3/2/1 副本25 剩余
// 125秒/1=分数0 门槛不过/
// 2=定时器到期); 本窗无按钮,
// 覆盖层只读不发包。
const buildSecretLandSkinData = () => {
  let activity = null, fuben = null;
  try {
    activity = currentActivity();
    wireActivityTables();
    fuben = currentFuben();
  } catch { /* 初始化未完 */ }
  const hasReal = !!activity
    && (activity.secretBoxScore
      || activity.wordsBoxScore
      || activity.materialsBoxScore
      || activity.jingjiDeadlineMs != null);
  if (!hasReal && params.get("skinpage") != null) {
    const page = params.get("skinpage");
    const scores = { secretBoxScore: 3,
      wordsBoxScore: 2,
      materialsBoxScore: 1 };
    if (page === "1")
      return secretLandSkinData({
        tables: configTables,
        scores: { secretBoxScore: 0,
          wordsBoxScore: 0,
          materialsBoxScore: 0 },
        fubenID: 0,
        jingjiRemainingMs: 125000,
        isPhone:
          params.get("mobile") === "1" });
    if (page === "2")
      return secretLandSkinData({
        tables: configTables, scores,
        fubenID: 25,
        jingjiRemainingMs: -500,
        timerStarted: true,
        isPhone:
          params.get("mobile") === "1" });
    return secretLandSkinData({
      tables: configTables, scores,
      fubenID: 25,
      jingjiRemainingMs: 125000,
      isPhone:
        params.get("mobile") === "1" });
  }
  return secretLandSkinData({
    tables: configTables, activity,
    fubenID: fuben?.fubenID ?? null,
    nowMs: Date.now(),
    isPhone: params.get("mobile") === "1",
  });
};
// 自动复活覆盖层数据: 0/72
// 下发引擎 session 尚未解码,
// 无真实状态可优先; ?skinpage=
// 0/1/2 合成样本 (0=id4 消耗
// 原地复活/1=id1 回城+回城变强
// 特权等值不加速/2=id2 特权
// 加速无按钮), 无参数为首次
// 无 info 开窗态 (cd 显 9)。
// 倒计时按覆盖层首次构建起
// 走秒 (500ms 签名重建)。
let autoReviveOpenedAt = null;
const buildAutoReviveSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return autoReviveSkinData({
      tables: configTables });
  if (autoReviveOpenedAt == null)
    autoReviveOpenedAt = Date.now();
  const elapsedTicks = Math.floor(
    (Date.now() - autoReviveOpenedAt)
    / 1000);
  if (page === "1")
    return autoReviveSkinData({
      tables: configTables,
      resurrection: 1, elapsedTicks,
      info: { id: 1,
        fubenReviveCount: -1,
        reviveArr: [4, 6],
        name: "样本怪" } });
  if (page === "2")
    return autoReviveSkinData({
      tables: configTables,
      resurrection: 1, elapsedTicks,
      info: { id: 2,
        fubenReviveCount: 2,
        reviveArr: [],
        name: "样本怪" } });
  return autoReviveSkinData({
    tables: configTables,
    resurrection: 0, elapsedTicks,
    info: { id: 4,
      fubenReviveCount: 3,
      reviveArr: [1],
      name: "样本怪" } });
};
// 大地图覆盖层数据: 真实实体表
// 优先 (自己/实体点/areaName 取
// EntityStore, 格坐标换像素;
// small.jpg 尺寸/MAX_WIDTH 引擎
// 尚无 GameMap 状态, 真实态图
// 未到显形不冒充); 无真实实体
// 时 ?skinpage=0/1/2 合成样本
// (0=图到全量/1=队伍召集 tips/
// 2=图未到 NaN 点), 无参数空态。
const buildMapMaxSkinData = () => {
  const page = params.get("skinpage");
  let store = null;
  try { store = entityScene?.store ?? null; }
  catch { store = null; }
  const selfEnt = store?.self ?? null;
  if (page == null && selfEnt) {
    const px = (e) => ({
      recog: e.recog,
      x: (e.props?.get(1) ?? 0) * 64 + 32,
      y: (e.props?.get(2) ?? 0) * 64 + 32 });
    const npcs = [], chars = [];
    for (const e of store.entities.values()) {
      if (e.kind === "npc") npcs.push(px(e));
      else chars.push({ ...px(e),
        isMy: e.kind === "self",
        isCharRole: e.kind === "player",
        isPet: e.kind === "pet",
        mapColor: e.props?.get(800001),
        actorId: e.props?.get(0) });
    }
    return mapMaxSkinData({
      tables: configTables,
      areaName: store.areaName ?? "",
      self: { ...px(selfEnt),
        currentX: selfEnt.props?.get(1) ?? 0,
        currentY: selfEnt.props?.get(2) ?? 0 },
      npcs, chars });
  }
  if (page == null)
    return mapMaxSkinData({
      tables: configTables });
  const sample = {
    tables: configTables,
    mapName: "样本城", areaName: "安全区",
    mapFile: "D001", maxWidth: 6400,
    smallImage: { textureWidth: 800,
      textureHeight: 400,
      url: "map/D001/small.jpg?v=1" },
    self: { recog: 1, x: 6400, y: 3200,
      currentX: 100, currentY: 50,
      pathXY: { x: 110, y: 60 },
      aStarPatch: [
        { X: 100, Y: 50 }, { X: 102, Y: 52 },
        { X: 104, Y: 54 }, { X: 106, Y: 56 },
        { X: 108, Y: 58 },
        { X: 110, Y: 60 }] },
    ismini: true,
    npcs: [{ recog: 2, x: 1280, y: 1280 }],
    chars: [
      { recog: 3, x: 1920, y: 1920,
        isCharRole: true, mapColor: 3642619 },
      { recog: 5, x: 3200, y: 3200,
        actorId: 900 }],
    teleport: [
      { name: "传送门", posx: 10, posy: 10,
        mapHide: false },
      { name: "隐藏门", posx: 20, posy: 20,
        mapHide: true }],
  };
  if (page === "1")
    return mapMaxSkinData({
      ...sample, summonClick: 1 });
  if (page === "2")
    return mapMaxSkinData({
      ...sample, smallImage: null });
  return mapMaxSkinData(sample);
};
// 小地图覆盖层数据: 真实实体表
// 优先 (自己/实体点/areaName 取
// EntityStore, 格坐标换像素;
// small.jpg/MAX 尺寸引擎尚无
// GameMap 状态, 真实态加载中
// nScale=0 点除零显形不冒充);
// 无真实实体时 ?skinpage=0/1/2
// 合成样本 (0=图到全量/1=非
// mini 150x150/2=加载中除零),
// 无参数空态。
const buildMapMiniSkinData = () => {
  const page = params.get("skinpage");
  let store = null;
  try { store = entityScene?.store ?? null; }
  catch { store = null; }
  const selfEnt = store?.self ?? null;
  if (page == null && selfEnt) {
    const px = (e) => ({
      recog: e.recog,
      x: (e.props?.get(1) ?? 0) * 64 + 32,
      y: (e.props?.get(2) ?? 0) * 64 + 32 });
    const entities = [];
    for (const e of store.entities.values()) {
      if (e.kind === "self") continue;
      entities.push({ ...px(e),
        isCharRole: e.kind === "player",
        isPet: e.kind === "pet",
        isNpc: e.kind === "npc",
        mapColor: e.props?.get(800001),
        actorId: e.props?.get(0) });
    }
    return mapMiniSkinData({
      tables: configTables,
      areaName: store.areaName ?? "",
      ismini: true, imageLoaded: false,
      self: { ...px(selfEnt), isMy: true,
        currentX: selfEnt.props?.get(1) ?? 0,
        currentY: selfEnt.props?.get(2) ?? 0 },
      entities });
  }
  if (page == null)
    return mapMiniSkinData({
      tables: configTables });
  const sample = {
    tables: configTables,
    mapName: "样本城", areaName: "安全区",
    mapFile: "D001",
    maxWidth: 3200, maxHeight: 1600,
    ismini: true, imageLoaded: true,
    self: { recog: 1, x: 1600, y: 800,
      currentX: 25, currentY: 12,
      isMy: true },
    entities: [
      { recog: 2, x: 640, y: 640,
        isNpc: true },
      { recog: 3, x: 960, y: 960,
        isCharRole: true, mapColor: 3642619 },
      { recog: 5, x: 1600, y: 1600,
        actorId: 900 }],
    teleport: [
      { name: "传送门", posx: 10, posy: 10,
        mapHide: false },
      { name: "隐藏门", posx: 20, posy: 20,
        mapHide: true }],
    target: { x: 30, y: 12 },
  };
  if (page === "1")
    return mapMiniSkinData({
      ...sample, ismini: false });
  if (page === "2")
    return mapMiniSkinData({
      ...sample, imageLoaded: false });
  return mapMiniSkinData(sample);
};
// 召集确认覆盖层数据: 引擎尚无
// 0/74 状态, 无参数空态 (旧无 obj
// 立即关窗显形); ?skinpage=0/1/2
// 合成样本 (0=队伍召集/1=行会
// 召集/2=Scenes 缺行抛错), 场景名
// 取真实 Scenes 配置。
const buildCallSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return callSkinData({
      tables: configTables });
  const obj = { type: 1, scenesId: 100,
    x: 25, y: 12, name: "样本队长" };
  if (page === "1")
    return callSkinData({ tables: configTables,
      obj: { ...obj, type: 2 } });
  if (page === "2")
    return callSkinData({ tables: configTables,
      obj: { ...obj, scenesId: 999999 } });
  return callSkinData(
    { tables: configTables, obj });
};
// 狂暴状态覆盖层数据: 真实自己
// 实体优先 (狂暴属性 99/元宝等
// 货币属性/VIP 位图 70 取
// EntityStore, 价格 type 按旧
// MPDpiB 映射货币属性, 装备价
// 背包数未接线传 null 计数);
// 无真实实体时 ?skinpage=0/1/2
// 合成样本 (0=页签0 未开启余额
// 够绿卡达标/1=页签1 已开启/
// 2=余额不足 VIP 未达), 无参数
// 无实体空态。?skintab= 定页签。
const buildViolentSkinData = () => {
  const page = params.get("skinpage");
  const tabParam = params.get("skintab");
  const tab = tabParam == null
    ? (page === "1" ? 1 : 0)
    : Number(tabParam);
  let store = null;
  try { store = entityScene?.store ?? null; }
  catch { store = null; }
  const selfEnt = store?.self ?? null;
  if (page == null && selfEnt) {
    const price = configTables
      ?.rageConf?.()?.RagePrice?.[0]
      ?? null;
    const propFor = { 1: 55, 2: 54,
      3: 56, 4: 57 };
    const balance = !price ? null
      : propFor[price.type] != null
        ? (selfEnt.props
            ?.get(propFor[price.type])
            ?? 0)
        : price.type == 0 ? null : 0;
    return violentSkinData({
      tables: configTables, tab,
      payer: true,
      violent: selfEnt.props?.get(99) ?? 0,
      balance,
      vipState: selfEnt.props?.get(70)
        ?? 0 });
  }
  if (page == null)
    return violentSkinData({
      tables: configTables, tab });
  if (page === "1")
    return violentSkinData({
      tables: configTables, tab,
      payer: true, violent: 1,
      balance: 200, vipState: 16 });
  if (page === "2")
    return violentSkinData({
      tables: configTables, tab,
      payer: true, violent: 0,
      balance: 100, vipState: 0 });
  return violentSkinData({
    tables: configTables, tab,
    payer: true, violent: 0,
    balance: 200, vipState: 16 });
};
// 次元宝箱覆盖层数据: 真实自己
// 实体次元钥匙属性 89 + 背包三
// 宝箱数优先; 无真实实体时
// ?skinpage=0/1/2 合成样本
// (0=三格都有钥匙3自动选归属/
// 1=钥匙0手选参与格提示/
// 2=全零不选残留默认), 无参数
// 无实体空态计数显形。
const buildBossBoxSkinData = () => {
  const page = params.get("skinpage");
  let bag = null, self = null;
  try {
    bag = currentBag();
    self = entityScene?.store?.self
      ?? null;
  } catch { /* 初始化未完 */ }
  if (page == null && self) {
    return bossBoxSkinData({
      tables: configTables,
      payer: true,
      keyNum: self.props?.get(89) ?? 0,
      counts: bag
        ? [1087, 1086, 1085].map(
            (id) => bag.countByItemId
              .get(id) ?? 0)
        : null });
  }
  if (page == null)
    return bossBoxSkinData({
      tables: configTables });
  if (page === "1")
    return bossBoxSkinData({
      tables: configTables,
      payer: true, keyNum: 0,
      counts: [0, 0, 2], select: 0 });
  if (page === "2")
    return bossBoxSkinData({
      tables: configTables,
      payer: true, keyNum: 5,
      counts: [0, 0, 0] });
  return bossBoxSkinData({
    tables: configTables,
    payer: true, keyNum: 3,
    counts: [2, 1, 1] });
};
// 洗红名覆盖层数据: 真实
// GlobalStore 26/78 今日次数优先
// (npcId 取配置唯一洗红名行 15,
// recog 未接线透 null); 无真实
// 次数时 ?skinpage=0/1/2 合成样本
// (0=次数1/1=26/78 未下发
// undefined 拼文案/2=缺 NPC 行
// 抛错截断), 无参数无真实次数
// 未 open 空态计数显形。点击发
// 0/5 属交互层, 覆盖层只读不发包。
const buildWashRedNameSkinData = () => {
  const page = params.get("skinpage");
  let globalData = null;
  try {
    globalData = currentGlobal();
  } catch { /* 初始化未完 */ }
  const realCount = globalData
    ?.washRedNameCount ?? null;
  if (page == null && realCount != null) {
    return washRedNameSkinData({
      tables: configTables,
      recog: null, npcId: 15,
      washCount: realCount });
  }
  if (page == null)
    return washRedNameSkinData({
      tables: configTables,
      opened: false });
  if (page === "1")
    return washRedNameSkinData({
      tables: configTables,
      recog: 1, npcId: 15 });
  if (page === "2")
    return washRedNameSkinData({
      tables: configTables,
      recog: 1, npcId: 99999,
      washCount: 0 });
  return washRedNameSkinData({
    tables: configTables,
    recog: 1, npcId: 15,
    washCount: 1 });
};
// 沙巴克奖励覆盖层数据: 真实
// GuildStore 10/26 两串 (pair26
// 城主/行会) 优先; 无真实两串时
// ?skinpage=0/1/2 合成样本 (0=
// 两名/1=空串显暂无/2=缺 Notice
// 行列表残留空), 无参数无真实
// 两串未 open 空态计数显形。
// 点击发 10/24/open 发 10/25 属
// 交互层, 覆盖层只读不发包。
const buildShabakRewardsSkinData = () => {
  const page = params.get("skinpage");
  let guildData = null;
  try {
    guildData = currentGuild();
  } catch { /* 初始化未完 */ }
  const realPair = guildData?.pair26 ?? null;
  if (page == null && realPair != null) {
    return shabakRewardsSkinData({
      tables: configTables,
      pair26: realPair });
  }
  if (page == null)
    return shabakRewardsSkinData({
      tables: configTables,
      opened: false });
  if (page === "1")
    return shabakRewardsSkinData({
      tables: configTables,
      pair26: { a: "", b: "" } });
  if (page === "2")
    return shabakRewardsSkinData({
      tables: configTables,
      noticeId: 99999,
      pair26: { a: "样本城主",
        b: "样本行会" } });
  return shabakRewardsSkinData({
    tables: configTables,
    pair26: { a: "样本城主",
      b: "样本行会" } });
};
// NPC 主窗覆盖层数据: 真实 NPC
// 打开态 (recog/propSet) 未接线,
// ?skinpage=0/1/2 真实 config 行
// 样本 (0=101 安家布衣商店+传送/
// 1=185 空名+查看掉落/2=227 寻宝
// 秘境传送态), 无参数未 open
// 空态计数显形。点击分发属交互
// 层, 覆盖层只读不发包。
const buildNpcSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return npcSkinData({
      tables: configTables,
      opened: false });
  if (page === "1")
    return npcSkinData({
      tables: configTables,
      npcId: 185, level: 30 });
  if (page === "2")
    return npcSkinData({
      tables: configTables,
      npcId: 227, level: 30,
      transFuncId: 143 });
  return npcSkinData({
    tables: configTables,
    npcId: 101, level: 30 });
};
// 充值主窗覆盖层数据: 真实 pfID
// 打开态未接线, ?skinpage=0/1/2
// 真实 config 组样本 (0=pf10001
// 八档/1=pf10007 十档溢出抛错/
// 2=pf99999 缺组残留皮肤默认),
// 无参数未 open 空态。购买属外部
// 支付, 覆盖层只读不发包不开通道。
const buildRechargeSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return rechargeSkinData({
      tables: configTables,
      opened: false });
  if (page === "1")
    return rechargeSkinData({
      tables: configTables,
      pfID: 10007 });
  if (page === "2")
    return rechargeSkinData({
      tables: configTables,
      pfID: 99999 });
  return rechargeSkinData({
    tables: configTables,
    pfID: 10001 });
};
// 充值 Request 等待窗覆盖层数据:
// ?skinpage=0/1/2 样本 (0=initUI
// 赋值/1=close 残留/2=重开残留),
// 无参数未 init 空态。
const buildRechargeRequestSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return rechargeRequestSkinData({
      inited: false });
  const first = rechargeRequestSkinData({});
  if (page === "1")
    return rechargeRequestSkinData({
      inited: false, prev: first });
  if (page === "2")
    return rechargeRequestSkinData({
      inited: true, prev: first });
  return first;
};
// 锻造主窗覆盖层数据:
// ?skinpage=0/1/2 真实 config
// 样本 (0=概率档1 展示19件/1=
// 概率档3 展示25件+十件奖励/2=
// 概率档99 缺行+单件奖励),
// 无参数未 open 空态。材料拥有量
// 合成 25, 六钮只透出意图。
const buildForgeSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return forgeSkinData({
      tables: configTables,
      opened: false });
  const show3 = configTables
    ?.forgeConfigRow(3)?.showRewards
    ?? [];
  if (page === "1")
    return forgeSkinData({
      tables: configTables,
      probabilityID: 3, itemCount: 25,
      rewards: show3.slice(0, 10) });
  if (page === "2")
    return forgeSkinData({
      tables: configTables,
      probabilityID: 99, itemCount: 25,
      rewards: show3.slice(0, 1) });
  return forgeSkinData({
    tables: configTables,
    probabilityID: 1, itemCount: 25 });
};
// 锻造历史记录窗覆盖层数据:
// 真实 ForgeStore.history
// (19/2 生成) 优先; ?skinpage=
// 0/1/2 真实 config 样本
// (0=3条/1=12条滚动/2=空历史
// prev 残留2条), 无参数且无
// 真实历史未 open 空态。条目名
// 取 ForgeConfig[1].showRewards
// 真实 StdItems 名, desc 按旧
// forgeRecordDesc 拼法。
const buildForgeRecordSkinData = () => {
  const page = params.get("skinpage");
  let forgeData = null;
  try {
    forgeData = currentForge();
  } catch { /* 初始化未完 */ }
  const realHistory = forgeData?.history
    ?? null;
  if (page == null && realHistory?.length)
    return forgeRecordSkinData(
      { history: realHistory });
  if (page == null)
    return forgeRecordSkinData(
      { opened: false });
  const show1 = configTables
    ?.forgeConfigRow(1)?.showRewards
    ?? [];
  const sample = (n, startIdx = 0) =>
    Array.from({ length: n }, (_, i) => {
      const row = configTables
        ?.stdItemRow(show1[i % show1.length]
          ?.id);
      return {
        desc: forgeRecordDesc(
          new Date(2026, 11, 29, 14, i)
            .getTime(),
          row?.name ?? `物品${i}`),
        idx: startIdx + i };
    });
  if (page === "1")
    return forgeRecordSkinData(
      { history: sample(12) });
  if (page === "2")
    return forgeRecordSkinData({
      history: [],
      prev: forgeRecordSkinData(
        { history: sample(2) }) });
  return forgeRecordSkinData(
    { history: sample(3) });
};
// 锻造回收窗覆盖层数据:
// 真实 ForgeStore.recycleInfo
// (19/7) + recycleArr 优先
// (checkOpen 经 currentGlobal,
// vipLv 未接线 null 遮罩未知
// 计数); ?skinpage=0/1/2
// 真实 config 样本 (0=全行
// vip1 含 cd/任意回收/cd0
// 过滤/1=openDay1 行 vip0/
// 2=缺行999+recover 关遮罩),
// 无参数且 19/7 未到未 open
// 空态。
const buildForgeRecycleSkinData = () => {
  const page = params.get("skinpage");
  let forgeData = null;
  let globalData = null;
  let self = null;
  try {
    forgeData = currentForge();
    globalData = currentGlobal();
    self = entityScene?.store?.self
      ?? null;
  } catch { /* 初始化未完 */ }
  const level = self?.props
    .get(PROP.AP_LEVEL) ?? null;
  const circle = self?.props
    .get(PROP.AP_ACTOR_CIRCLE) ?? null;
  const realCheckOpen = (cond) => {
    if (!cond) return true;
    if (!globalData) return null;
    return globalData.checkOpen(cond, {
      level, zsLevel: circle,
      sectionOpenDay: globalData.loaded[28]
        ? globalData.sectionOpenDay
        : null });
  };
  if (page == null
      && forgeData?.recycleLoaded
      && configTables) {
    let ids = null;
    try {
      ids = forgeData.recycleArr();
    } catch { ids = null; }
    return forgeRecycleSkinData({
      tables: configTables,
      recycleInfo: forgeData.recycleInfo,
      recycleLoaded: true,
      ids,
      checkOpen: realCheckOpen,
      vipLv: null });
  }
  if (page == null)
    return forgeRecycleSkinData({
      tables: configTables,
      opened: false });
  if (page === "1")
    return forgeRecycleSkinData({
      tables: configTables,
      recycleLoaded: true,
      recycleInfo: {},
      checkOpen: (c) =>
        (c?.openDay ?? 1) <= 1,
      vipLv: 0 });
  if (page === "2")
    return forgeRecycleSkinData({
      tables: configTables,
      ids: [1, 999],
      recycleInfo: {},
      checkOpen: () => false,
      vipLv: 9 });
  return forgeRecycleSkinData({
    tables: configTables,
    recycleLoaded: true,
    checkOpen: () => true,
    vipLv: 1,
    recycleInfo: {
      1: { cd: 90061, num: 1 },
      2: { cd: 1800, num: 0 },
      3: { cd: 0, num: 5 },
      11: { cd: 3600, num: -1 } } });
};
// 锻造洗炼窗覆盖层数据:
// 真实 EquipStore.equips/
// suitEquips + ForgeStore
// .refiningResult (19/4) 优先
// (checkOpen 经 currentGlobal,
// ownedCount 未接线未知计数);
// ?skinpage=0/1/2 真实 config
// 样本 (0=身上含 suit/待替换/
// 付费全行/勾选838, 1=背包
// 页签+已替换, 2=失败),
// 无参数且装备未加载未 open
// 空态。
const buildForgeRefiningSkinData = () => {
  const page = params.get("skinpage");
  let forgeData = null;
  let equipData = null;
  let globalData = null;
  let self = null;
  try {
    forgeData = currentForge();
    equipData = currentEquip();
    globalData = currentGlobal();
    self = entityScene?.store?.self
      ?? null;
  } catch { /* 初始化未完 */ }
  const level = self?.props
    .get(PROP.AP_LEVEL) ?? null;
  const circle = self?.props
    .get(PROP.AP_ACTOR_CIRCLE) ?? null;
  const realCheckOpen = (cond) => {
    if (!cond) return true;
    if (!globalData) return null;
    return globalData.checkOpen(cond, {
      level, zsLevel: circle,
      sectionOpenDay: globalData.loaded[28]
        ? globalData.sectionOpenDay
        : null });
  };
  if (page == null && equipData?.loaded
      && configTables)
    return forgeRefiningSkinData({
      tables: configTables,
      equips: equipData.equips,
      suitEquips: equipData.suitEquips,
      checkOpen: realCheckOpen,
      result: forgeData?.refiningResult
        ?? null });
  if (page == null)
    return forgeRefiningSkinData({
      tables: configTables,
      opened: false });
  const owned = (type, id) =>
    type === 2 ? 60000
    : id === 480 ? 0 : 1;
  const equips = [
    { wItemId: 647, series: 11,
      wStar: 0, btCount: 1,
      topLine: "", refining: "" },
    { wItemId: 659, series: 22,
      wStar: 3, btCount: 1,
      topLine: "11,2|23,1",
      refining: "11,3|23,1|29,1" },
    { wItemId: 656, series: 33,
      wStar: 0, btCount: 1,
      topLine: "5,10", refining: "" }];
  if (page === "1")
    return forgeRefiningSkinData({
      tables: configTables,
      tabIndex: 1,
      bagEquips: equips.slice(0, 2),
      checkOpen: (c) =>
        (c?.openDay ?? 1) <= 1,
      ownedCount: owned,
      result: { errcode: 0,
        replace: 1,
        currAttr: "11,3|5,10",
        newAttr: "" } });
  if (page === "2")
    return forgeRefiningSkinData({
      tables: configTables,
      equips,
      checkOpen: () => false,
      ownedCount: owned,
      result: { errcode: 0,
        replace: 0,
        currAttr: "11,2|23,1",
        newAttr: "" } });
  return forgeRefiningSkinData({
    tables: configTables,
    equips,
    suitEquips: [
      { wItemId: 859, series: 44,
        wStar: 0, btCount: 1,
        topLine: "", refining: "" }],
    checkOpen: (c) =>
      (c?.openDay ?? 1) <= 85,
    ownedCount: owned,
    checkedItemIds: [838] });
};
// 锻造升星窗覆盖层数据:
// 真实 EquipStore.equips/
// suitEquips + ForgeStore
// .lastUpStar (19/8) 优先
// (sectionOpenDay 经
// currentGlobal, ownedCount
// 未接线未知计数);
// ?skinpage=0/1/2 真实 config
// 样本 (0=身上含 suit/3星/
// 勾选954, 1=12星满星,
// 2=6星+19/8 失败), 无参数
// 且装备未加载未 open 空态。
const buildForgeUpStarSkinData = () => {
  const page = params.get("skinpage");
  let forgeData = null;
  let equipData = null;
  let globalData = null;
  try {
    forgeData = currentForge();
    equipData = currentEquip();
    globalData = currentGlobal();
  } catch { /* 初始化未完 */ }
  const sectionOpenDay =
    globalData?.loaded[28]
      ? globalData.sectionOpenDay
      : null;
  if (page == null && equipData?.loaded
      && configTables)
    return forgeUpStarSkinData({
      tables: configTables,
      equips: equipData.equips,
      suitEquips: equipData.suitEquips,
      sectionOpenDay,
      result: forgeData?.lastUpStar
        ?? null });
  if (page == null)
    return forgeUpStarSkinData({
      tables: configTables,
      opened: false });
  const owned = (type, id) =>
    type === 2 ? 60000 : 1;
  const equips = [
    { wItemId: 647, series: 11,
      wStar: 0, btCount: 1, topLine: "" },
    { wItemId: 659, series: 22,
      wStar: 3, btCount: 1, topLine: "" },
    { wItemId: 656, series: 33,
      wStar: 7, btCount: 1, topLine: "" }];
  if (page === "1")
    return forgeUpStarSkinData({
      tables: configTables,
      equips: [{ wItemId: 659,
        series: 22, wStar: 12,
        btCount: 1, topLine: "" }],
      ownedCount: owned,
      sectionOpenDay: 99 });
  if (page === "2")
    return forgeUpStarSkinData({
      tables: configTables,
      equips: [{ wItemId: 647,
        series: 11, wStar: 6,
        btCount: 1, topLine: "" }],
      ownedCount: owned,
      checkedItemIds: [852],
      sectionOpenDay: 99,
      result: { errcode: 4 } });
  return forgeUpStarSkinData({
    tables: configTables,
    equips,
    suitEquips: [
      { wItemId: 859, series: 44,
        wStar: 0, btCount: 1,
        topLine: "" }],
    ownedCount: owned,
    checkedItemIds: [954],
    sectionOpenDay: 99 });
};
// 锻造合成窗覆盖层数据:
// 真实等级/转生 (self props)
// + sectionOpenDay 优先
// (gameMode/ownedCount 未接线
// 未知计数, checkOpen 经
// currentGlobal); ?skinpage
// =0/1/2 真实 config 样本
// (0=合成装备/魂玉 Uitype1
// 十次钮, 1=材料/特权
// Uitype2 横条 mergelimit,
// 2=子菜单过滤变短选中落空),
// 无参数且等级未加载未 open
// 空态。
const buildForgeSynthesisSkinData = () => {
  const page = params.get("skinpage");
  let globalData = null;
  let self = null;
  try {
    globalData = currentGlobal();
    self = entityScene?.store?.self
      ?? null;
  } catch { /* 初始化未完 */ }
  const level = self?.props
    .get(PROP.AP_LEVEL) ?? null;
  const circle = self?.props
    .get(PROP.AP_ACTOR_CIRCLE) ?? null;
  const openDay = globalData?.loaded[28]
    ? globalData.sectionOpenDay : null;
  const realCheckOpen = (cond) => {
    if (!cond) return true;
    if (!globalData) return null;
    return globalData.checkOpen(cond, {
      level, zsLevel: circle,
      sectionOpenDay: openDay });
  };
  if (page == null && level != null
      && configTables)
    return forgeSynthesisSkinData({
      tables: configTables,
      level, circle, openDay,
      checkOpen: realCheckOpen });
  if (page == null)
    return forgeSynthesisSkinData({
      tables: configTables,
      opened: false });
  if (page === "1")
    return forgeSynthesisSkinData({
      tables: configTables,
      level: 99, circle: 6, openDay: 99,
      gameMode: 0, tadIdx: 2,
      tabListIdx: 1,
      ownedCount: (type) =>
        type === 2 ? 60000
        : type === 4 ? 100 : 5,
      checkOpen: (c) => !c?.vip });
  if (page === "2")
    return forgeSynthesisSkinData({
      tables: configTables,
      level: 1, circle: 0, openDay: 1,
      gameMode: 0, tadIdx: 1,
      tabListIdx: 9,
      ownedCount: (type) =>
        type === 2 ? 60000 : 2,
      checkOpen: () => true });
  return forgeSynthesisSkinData({
    tables: configTables,
    level: 99, circle: 6, openDay: 99,
    gameMode: 0,
    ownedCount: (type) =>
      type === 2 ? 60000 : 2,
    checkOpen: () => true });
};
// 锻造父壳覆盖层数据: 子面板
// 升星真实 EquipStore+
// lastUpStar 优先 (经
// buildForgeUpStarSkinData,
// 无参数且装备未加载未 open
// 空态); ?skinpage=0/1/2
// 真实 config 样本 (子升星
// sample0 装备, 0=open,
// 1=close 帧销毁残留,
// 2=同实例重开抛错)。
const buildForgeWinSkinData = () => {
  const page = params.get("skinpage");
  if (page == null) {
    const childData =
      buildForgeUpStarSkinData();
    return forgeWinSkinData({
      tables: configTables,
      opened: childData.opened,
      childData });
  }
  const childInput = {
    equips: [
      { wItemId: 647, series: 11,
        wStar: 0, btCount: 1,
        topLine: "" },
      { wItemId: 659, series: 22,
        wStar: 3, btCount: 1,
        topLine: "" },
      { wItemId: 656, series: 33,
        wStar: 7, btCount: 1,
        topLine: "" }],
    suitEquips: [
      { wItemId: 859, series: 44,
        wStar: 0, btCount: 1,
        topLine: "" }],
    ownedCount: (type, id) =>
      type === 2 ? 60000 : 1,
    checkedItemIds: [954],
    sectionOpenDay: 99 };
  if (page === "1")
    return forgeWinSkinData({
      tables: configTables,
      closed: true, childInput });
  if (page === "2")
    return forgeWinSkinData({
      tables: configTables,
      reopen: true, childInput });
  return forgeWinSkinData({
    tables: configTables,
    childInput });
};
// 洗炼父壳 BaptismWin 覆盖层
// 数据: 子洗炼真实数据优先
// (经 buildForgeRefiningSkinData,
// 无参数且装备未加载未 open
// 空态); ?skinpage=0/1/2
// 真实 config 样本 (子洗炼
// sample0 装备, 0=open 标题
// 洗炼, 1=close 帧销毁残留,
// 2=同实例重开抛错)。
const buildBaptismWinSkinData = () => {
  const page = params.get("skinpage");
  if (page == null) {
    const childData =
      buildForgeRefiningSkinData();
    return baptismWinSkinData({
      tables: configTables,
      opened: childData.opened,
      childData });
  }
  const childInput = {
    equips: [
      { wItemId: 647, series: 11,
        wStar: 0, btCount: 1,
        topLine: "", refining: "" },
      { wItemId: 659, series: 22,
        wStar: 3, btCount: 1,
        topLine: "11,2|23,1",
        refining: "11,3|23,1|29,1" },
      { wItemId: 656, series: 33,
        wStar: 0, btCount: 1,
        topLine: "5,10",
        refining: "" }],
    suitEquips: [
      { wItemId: 859, series: 44,
        wStar: 0, btCount: 1,
        topLine: "", refining: "" }],
    checkOpen: (c) =>
      (c?.openDay ?? 1) <= 85,
    ownedCount: (type, id) =>
      type === 2 ? 60000
      : id === 480 ? 0 : 1,
    checkedItemIds: [838] };
  if (page === "1")
    return baptismWinSkinData({
      tables: configTables,
      closed: true, childInput });
  if (page === "2")
    return baptismWinSkinData({
      tables: configTables,
      reopen: true, childInput });
  return baptismWinSkinData({
    tables: configTables,
    childInput });
};
// 回收父壳 RecycleWin 覆盖层
// 数据: 子回收真实数据优先
// (经 buildForgeRecycleSkinData,
// 无参数且回收未加载未 open
// 空态, 默认回收页); ?skinpage
// =0/1/2 真实 config 样本
// (0=回收页, 1=合成页且回收
// 子已建隐藏, 2=open 双子后
// close 帧不销毁残留)。
const buildRecycleWinSkinData = () => {
  const page = params.get("skinpage");
  if (page == null) {
    const recycleData =
      buildForgeRecycleSkinData();
    return recycleWinSkinData({
      tables: configTables,
      opened: recycleData.opened,
      recycleData });
  }
  const recycleInput = {
    recycleLoaded: true,
    checkOpen: () => true,
    vipLv: 1,
    recycleInfo: {
      1: { cd: 90061, num: 1 },
      2: { cd: 1800, num: 0 },
      3: { cd: 0, num: 5 },
      11: { cd: 3600, num: -1 } } };
  const synthesisInput = {
    level: 99, circle: 6, openDay: 99,
    gameMode: 0,
    ownedCount: (type) =>
      type === 2 ? 60000 : 2,
    checkOpen: () => true };
  if (page === "1")
    return recycleWinSkinData({
      tables: configTables, idx: 1,
      visited: [0],
      recycleInput, synthesisInput });
  if (page === "2")
    return recycleWinSkinData({
      tables: configTables,
      closed: true, visited: [1],
      recycleInput, synthesisInput });
  return recycleWinSkinData({
    tables: configTables,
    recycleInput, synthesisInput });
};
// 技能描述 tip TipsSkillDescView
// 覆盖层数据: 无参数未
// updateStr 空态; ?skinpage
// =0/1/2 真实 config 样本
// (0=全 conds 合成入参+真实
// StdItems 829 名, 1=真实调用
// 形状 {conds:null,desc} desc
// 取真实 SkillsLevelConf
// skillDesc, 2=updateStr 后
// close 清文案 xy 残留)。
const buildTipsSkillDescSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsSkillDescSkinData({
      tables: configTables,
      opened: false });
  let realDesc = null;
  if (configTables)
    for (const byLevel of
        configTables.skillLevels.values()) {
      for (const row of byLevel.values())
        if (row.skillDesc) {
          realDesc = row.skillDesc;
          break;
        }
      if (realDesc) break;
    }
  const fullInput = {
    name: "烈火剑法", level: 3,
    desc: "造成伤害",
    conds: [
      { cond: 6, value: 10 },
      { cond: 3, value: 829,
        count: 2, consume: 1 },
      { cond: 1, value: 35 },
      { cond: 2, value: 500,
        consume: 1 },
      { cond: 4, value: 2 } ] };
  if (page === "1")
    return tipsSkillDescSkinData({
      tables: configTables,
      input: { conds: null,
        desc: realDesc },
      xy: { x: 100, y: 50 } });
  if (page === "2")
    return tipsSkillDescSkinData({
      tables: configTables,
      input: fullInput,
      xy: { x: 1200, y: 700 },
      size: { width: 335, height: 100 },
      closed: true });
  return tipsSkillDescSkinData({
    tables: configTables,
    input: fullInput,
    xy: { x: 100, y: 50 } });
};
// 货币描述 tip TipsMoneyView
// 覆盖层数据: 无参数未
// updateStr 空态; ?skinpage
// =0/1/2 真实 config 样本
// (0=真实 NumericalIcon[1]
// 金币 description, 1=富文本
// 合成入参+右下钳制,
// 2=updateStr 后 close 清
// 文案 xy 残留)。
const buildTipsMoneySkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsMoneySkinData({
      opened: false });
  const realDesc = configTables
    ?.numericalIcon?.(1)?.description
    ?? null;
  if (page === "1")
    return tipsMoneySkinData({
      input: "|C:0xb4926c&T:金币|"
        + "|S:24&U:1&T:说明|平文",
      xy: { x: 1200, y: 700 },
      size: { width: 335, height: 100 } });
  if (page === "2")
    return tipsMoneySkinData({
      input: realDesc,
      xy: { x: 1200, y: 700 },
      size: { width: 335, height: 100 },
      closed: true });
  return tipsMoneySkinData({
    input: realDesc,
    xy: { x: 100, y: 50 } });
};
// Buff/通用文本 tip
// TipsBuffView 覆盖层数据:
// 无参数未 onResizeUI 空态;
// ?skinpage=0/1/2 真实
// config 样本 (0=真实
// BuffConf 首行 name, 1=假值
// 入参只定位旧文案残留,
// 2=onResizeUI 后 close 清
// data/txt xy 残留)。
const buildTipsBuffSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsBuffSkinData({
      opened: false });
  const realName = configTables
    ? [...configTables.buffs.values()]
        .find((r) => r.name)?.name
        ?? null
    : null;
  if (page === "1")
    return tipsBuffSkinData({
      input: "",
      xy: { x: 500, y: 500 },
      prevData: realName,
      prevText: realName,
      prevXy: { x: 10, y: 20 } });
  if (page === "2")
    return tipsBuffSkinData({
      input: realName,
      xy: { x: 1200, y: 700 },
      size: { width: 200, height: 100 },
      closed: true });
  return tipsBuffSkinData({
    input: realName,
    xy: { x: 100, y: 50 } });
};
// 掉落名 tip TipsDropView
// 覆盖层数据: 无参数未
// onResizeUI 空态; ?skinpage=
// 0/1/2 样本 (0=金币+真实
// StdItems 首行 name 多行,
// 1=假值入参只定位旧文案
// 残留无居中, 2=onResizeUI
// 后 close 空函数全残留)。
const buildTipsDropSkinData = () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsDropSkinData({
      opened: false });
  const realName = configTables
    ? [...configTables.items.values()]
        .find((r) => r.name)?.name
        ?? null
    : null;
  const dropText = realName
    ? "金币\n" + realName : null;
  if (page === "1")
    return tipsDropSkinData({
      input: "",
      xy: { x: 500, y: 500 },
      prevData: dropText,
      prevText: dropText,
      prevXy: { x: 10, y: 20 } });
  if (page === "2")
    return tipsDropSkinData({
      input: dropText,
      xy: { x: 1200, y: 700 },
      closed: true });
  return tipsDropSkinData({
    input: dropText,
    xy: { x: 200, y: 100 } });
};
// NPC 查看掉落 tip
// TipsLookRewardsView 覆盖层
// 数据: 无参数未 updateStr
// 空态; ?skinpage=0/1/2 样本
// (0=真实 Npc 首行
// lookRewardDesc 富文本,
// 1=假值入参整段空跑旧文案
// 位置全残留, 2=updateStr
// 后 close 清文案 xy 残留)。
const buildTipsLookRewardsSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsLookRewardsSkinData({
      opened: false });
  const realDesc = configTables
    ? Object.values(
        configTables.npcConfRaw ?? {})
        .find((r) => r.lookRewardStr
          && r.lookRewardDesc)
        ?.lookRewardDesc ?? null
    : null;
  if (page === "1")
    return tipsLookRewardsSkinData({
      input: "",
      xy: { x: 500, y: 500 },
      prevText: tipsLookRewardsSkinData({
        input: realDesc,
        xy: { x: 10, y: 20 } }).text,
      prevXy: { x: 10, y: 20 } });
  if (page === "2")
    return tipsLookRewardsSkinData({
      input: realDesc,
      xy: { x: 1200, y: 700 },
      size: { width: 254, height: 100 },
      closed: true });
  return tipsLookRewardsSkinData({
    input: realDesc,
    xy: { x: 100, y: 50 } });
};
// 兵魂 tip TipsSoldierSoulView
// 覆盖层数据: 无参数未
// updateStr 空态; ?skinpage=
// 0/1/2 样本 (0=真实三表
// 3号9阶/10级/7星+洗炼
// "91,10", 1=type9 s缺失只
// 定位旧文案星组残留,
// 2=updateStr 后 close 清
// 文案星组 xy 残留)。
const buildTipsSoldierSoulSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsSoldierSoulSkinData({
      opened: false });
  const info = { soulOrder: 9,
    soulLv: 10, soulStar: 7,
    soulTopLine: "91,10" };
  const base = {
    input: { ID: 3, TYPE: 1 },
    xy: { x: 100, y: 50 },
    ownWeaponInfo: { 3: info },
    tables: configTables,
    bindLabHeight: 120 };
  if (page === "1") {
    const prev =
      tipsSoldierSoulSkinData(base);
    return tipsSoldierSoulSkinData({
      ...base,
      input: { ID: 3, TYPE: 9 },
      xy: { x: 1200, y: 700 },
      size: { width: 311, height: 200 },
      prev: { nameText: prev.nameText,
        bindText: prev.bindText,
        xy: prev.xy,
        starRows: prev.starRows,
        starGrpY: prev.starGrpY } });
  }
  if (page === "2")
    return tipsSoldierSoulSkinData({
      ...base,
      xy: { x: 1200, y: 700 },
      size: { width: 311, height: 200 },
      closed: true });
  return tipsSoldierSoulSkinData(base);
};
// 战力滚动数字窗
// TipsActorView 覆盖层数据:
// 无参数未 setData 空态;
// ?skinpage=0/1/2 样本
// (0=999->1000 type2 位数
// 增长, 1=重复 setData 累积
// 后缩位 1000->99 type3 走
// fightnum_d, 2=setData 后
// Naoc 关闭清数字摘最新图)。
const buildTipsActorSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsActorSkinData({
      opened: false });
  const base = { cur: 999,
    tar: 1000, type: 2 };
  if (page === "1") {
    const prev =
      tipsActorSkinData(base);
    return tipsActorSkinData({
      cur: 1000, tar: 99, type: 3,
      prev: { digits: prev.digits,
        tarDigits: prev.tarDigits,
        jobImgs: prev.jobImgs,
        bgs: prev.bgs,
        fireMc: prev.fireMc,
        addToEvent: prev.addToEvent,
        horizontalCenter:
          prev.horizontalCenter,
        bottom: prev.bottom,
        alpha: prev.alpha } });
  }
  if (page === "2")
    return tipsActorSkinData({
      ...base, closed: true });
  return tipsActorSkinData(base);
};
// Boss 刷新提示窗
// TipsBossRefreshView 覆盖层
// 数据: 无参数未 setData
// 空态; ?skinpage=0/1/2 样本
// (0=真实 BossConfig 行1
// 沃玛教主 showwindow1,
// 1=entityid 不存在残留
// 上次图标/名, 2=勾选不再
// 提示后重复 setData 行12
// showwindow2 再 hide 残留)。
const buildTipsBossRefreshSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsBossRefreshSkinData({
      opened: false });
  const entry1 = { bossId: 1,
    entityid: 92, showwindow: 1,
    mold: 2 };
  const prevOf = (d) => ({
    iconSource: d.iconSource,
    itemName: d.itemName,
    checkBoxSelected:
      d.checkBoxSelected,
    checkBindCount: d.checkBindCount,
    initUICount: d.initUICount,
    listenerAdds: d.listenerAdds,
    listenerRemoves:
      d.listenerRemoves,
    isShowTip: d.isShowTip,
    data: d.data,
    bossTipsIndex: d.bossTipsIndex,
    right: d.right,
    bottom: d.bottom,
    alpha: d.alpha });
  if (page === "1") {
    const prev =
      tipsBossRefreshSkinData({
        entry: entry1,
        tables: configTables });
    return tipsBossRefreshSkinData({
      entry: { bossId: 99,
        entityid: 999999,
        showwindow: 1, mold: 2 },
      tables: configTables,
      prev: prevOf(prev) });
  }
  if (page === "2") {
    const shown =
      tipsBossRefreshSkinData({
        entry: entry1,
        tables: configTables,
        checkBoxSelected: true,
        clickCheck: true });
    return tipsBossRefreshSkinData({
      entry: { bossId: 12,
        entityid: 146,
        showwindow: 2, mold: 3 },
      tables: configTables,
      prev: { ...prevOf(shown),
        bottom: 350, alpha: 0 },
      closed: true });
  }
  return tipsBossRefreshSkinData({
    entry: entry1,
    tables: configTables });
};
// 使用物品提示窗
// TipsUseItemView 覆盖层
// 数据: 无参数未 show
// 空态; ?skinpage=0/1/2 样本
// (0=真实 StdItems 行269
// 祝福油 icon13003
// showQuality0 普通类型1
// +倒计时, 1=真实
// ItemOpenUIConfig 行823
// 麻痹戒指 icon13363
// showQuality5 类型4,
// 2=行269 后 StdItems
// 缺失残留再非 userItem
// hide 残留)。
const buildTipsUseItemSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsUseItemSkinData({
      opened: false });
  const item269 = { wItemId: 269,
    series: 1001, btCount: 3,
    bagType: 0, isUserItem: true };
  const prevOf = (d) => ({
    labTitle: d.labTitle,
    dressLabel: d.dressLabel,
    iconSource: d.iconSource,
    itemName: d.itemName,
    itemNameColor: d.itemNameColor,
    autoDress: d.autoDress,
    timeNum: d.timeNum,
    itemData: d.itemData,
    curItem: d.curItem,
    right: d.right,
    bottom: d.bottom,
    alpha: d.alpha,
    listenerAdds: d.listenerAdds,
    listenerRemoves:
      d.listenerRemoves,
    timerRemoves: d.timerRemoves });
  if (page === "1")
    return tipsUseItemSkinData({
      item: { wItemId: 823,
        series: 2002, btCount: 1,
        bagType: 0,
        isUserItem: true },
      type: 4,
      tables: configTables });
  if (page === "2") {
    const first = tipsUseItemSkinData({
      item: item269, type: 1,
      tables: configTables });
    const missing =
      tipsUseItemSkinData({
        item: { wItemId: 999999,
          series: 3003, btCount: 1,
          bagType: 0,
          isUserItem: true },
        type: 1,
        tables: configTables,
        prev: prevOf(first) });
    return tipsUseItemSkinData({
      item: { wItemId: 823,
        series: 4004, btCount: 1 },
      type: 1,
      tables: configTables,
      prev: { ...prevOf(missing),
        bottom: 350, alpha: 0 },
      closed: true });
  }
  return tipsUseItemSkinData({
    item: item269, type: 1,
    tables: configTables });
};
// 批量使用物品提示窗
// TipsUseItemView2 覆盖层
// 数据: 无参数未 show
// 空态; ?skinpage=0/1/2 样本
// (0=真实 StdItems 行383
// 1转神装包 icon13255
// type131 dup9999 走类型2
// btCount5 sub 两次到3
// +倒计时, 1=行383 后
// 行412 强化石凭证
// icon13272 背包查无
// lbCount 残留3, 2=行383
// 后 StdItems 缺失残留
// 再非 userItem hide 残留)。
const buildTipsUseItem2SkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsUseItem2SkinData({
      opened: false });
  const item383 = { wItemId: 383,
    series: 1001, btCount: 5,
    bagType: 0, isUserItem: true };
  const prevOf = (d) => ({
    labTitle: d.labTitle,
    labTitleColor: d.labTitleColor,
    dressLabel: d.dressLabel,
    iconSource: d.iconSource,
    lbCount: d.lbCount,
    useNum: d.useNum,
    itemNum: d.itemNum,
    autoDress: d.autoDress,
    timeNum: d.timeNum,
    itemData: d.itemData,
    curItem: d.curItem,
    right: d.right,
    bottom: d.bottom,
    alpha: d.alpha,
    listenerAdds: d.listenerAdds,
    listenerRemoves:
      d.listenerRemoves,
    timerRemoves: d.timerRemoves });
  if (page === "1") {
    const first =
      tipsUseItem2SkinData({
        item: item383,
        tables: configTables,
        numClicks: ["sub", "sub"] });
    return tipsUseItem2SkinData({
      item: { wItemId: 412,
        series: 2002, btCount: 2,
        bagType: 0,
        isUserItem: true },
      tables: configTables,
      bagItem: null,
      prev: prevOf(first) });
  }
  if (page === "2") {
    const first =
      tipsUseItem2SkinData({
        item: item383,
        tables: configTables,
        numClicks: ["sub"] });
    const missing =
      tipsUseItem2SkinData({
        item: { wItemId: 999999,
          series: 3003, btCount: 1,
          bagType: 0,
          isUserItem: true },
        tables: configTables,
        prev: prevOf(first) });
    return tipsUseItem2SkinData({
      item: { wItemId: 412,
        series: 4004, btCount: 1 },
      tables: configTables,
      prev: { ...prevOf(missing),
        bottom: 350, alpha: 0 },
      closed: true });
  }
  return tipsUseItem2SkinData({
    item: item383,
    tables: configTables,
    numClicks: ["sub", "sub"] });
};
// 更好装备提示窗
// TipsGoodEquipView 覆盖层
// 数据: 无参数未 show
// 空态; ?skinpage=0/1/2 样本
// (0=真实 StdItems 行46
// 黄金屠龙 icon10045
// showQuality5 转生5
// 倒计时自动穿戴, 1=行401
// 冰雪屠龙 icon10021
// 转生19 高战力无倒计时
// 不自动穿戴, 2=行46 后
// StdItems 缺失残留再
// 非 userItem hide 残留)。
const buildTipsGoodEquipSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsGoodEquipSkinData({
      opened: false });
  const item46 = { wItemId: 46,
    series: 1001, btCount: 1,
    bagType: 1, isUserItem: true };
  const prevOf = (d) => ({
    itemName: d.itemName,
    itemNameColor: d.itemNameColor,
    dressLabel: d.dressLabel,
    iconSource: d.iconSource,
    autoDress: d.autoDress,
    timeNum: d.timeNum,
    isDress: d.isDress,
    cdTime: d.cdTime,
    itemData: d.itemData,
    curItem: d.curItem,
    right: d.right,
    bottom: d.bottom,
    alpha: d.alpha,
    listenerAdds: d.listenerAdds,
    listenerRemoves:
      d.listenerRemoves,
    timerRemoves: d.timerRemoves });
  if (page === "1")
    return tipsGoodEquipSkinData({
      item: { wItemId: 401,
        series: 2002, btCount: 1,
        bagType: 1,
        isUserItem: true },
      tables: configTables,
      circle: 19 });
  if (page === "2") {
    const first =
      tipsGoodEquipSkinData({
        item: item46,
        tables: configTables,
        circle: 5 });
    const missing =
      tipsGoodEquipSkinData({
        item: { wItemId: 999999,
          series: 3003, btCount: 1,
          bagType: 1,
          isUserItem: true },
        tables: configTables,
        circle: 5,
        prev: prevOf(first) });
    return tipsGoodEquipSkinData({
      item: { wItemId: 401,
        series: 4004, btCount: 1,
        bagType: 1 },
      tables: configTables,
      circle: 5,
      prev: { ...prevOf(missing),
        bottom: 350, alpha: 0 },
      closed: true });
  }
  return tipsGoodEquipSkinData({
    item: item46,
    tables: configTables,
    circle: 5 });
};

// 时装装备提示窗
// TipsEquipFashionView 覆盖层
// 数据: 无参数未 updateStr
// 空态; ?skinpage=0/1/2 样本
// (0=真实 StdItems 行1027
// 加勒比船长 sz_show_005
// 背包 iFbP 使用钮,
// 1=行1059 救主灵刃
// dup9999 btCount3 拆分+
// 使用钮, 2=行1027 后
// StdItems 缺失残留再
// close 残留)。
const buildTipsEquipFashionSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsEquipFashionSkinData({
      opened: false });
  const prevOf = (d) => ({
    nameText: d.nameText,
    nameRaw: d.nameRaw,
    bindText: d.bindText,
    bindRaw: d.bindRaw,
    nameSegments: d.nameSegments,
    bindSegments: d.bindSegments,
    imgBgVisible: d.imgBgVisible,
    imgBgSource: d.imgBgSource,
    fashionImgSource:
      d.fashionImgSource,
    itemMc: d.itemMc,
    starRows: d.starRows,
    starGrpY: d.starGrpY,
    splitBtn: d.splitBtn,
    useItemBtn: d.useItemBtn,
    splitData: d.splitData,
    xy: d.xy, x: d.x, y: d.y });
  const base = {
    xy: { x: 100, y: 50 },
    tables: configTables,
    iFbP: true, sex: 0,
    bindLabHeight: 60 };
  if (page === "1")
    return tipsEquipFashionSkinData({
      ...base,
      input: { kind: "userItem",
        wItemId: 1059, series: 2002,
        btCount: 3, bagType: 2 } });
  if (page === "2") {
    const first =
      tipsEquipFashionSkinData({
        ...base,
        input: { kind: "userItem",
          wItemId: 1027, series: 1001,
          btCount: 1, bagType: 2 } });
    const missing =
      tipsEquipFashionSkinData({
        ...base,
        input: { kind: "userItem",
          wItemId: 999999,
          series: 3003, btCount: 1,
          bagType: 2 },
        prev: prevOf(first) });
    return tipsEquipFashionSkinData({
      ...base,
      input: { kind: "userItem",
        wItemId: 1027, series: 1001,
        btCount: 1, bagType: 2 },
      prev: prevOf(missing),
      closed: true });
  }
  return tipsEquipFashionSkinData({
    ...base,
    input: { kind: "userItem",
      wItemId: 1027, series: 1001,
      btCount: 1, bagType: 2 } });
};
// 资源不足提示窗
// TipsInsuffResourcesView
// 覆盖层数据: 无参数未 open
// 空态 (皮肤默认小钱双叹号);
// ?skinpage=0/1/2 样本
// (0=open(qatYuanbao=4)
// 元宝文案, 1=open(qatBindYb=3)
// 非元宝空文案死分支,
// 2=open(4) close 后不传参
// 重开残留元宝文案)。
const buildTipsInsuffResourcesSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsInsuffResourcesSkinData({
      opened: false });
  const prevOf = (d) => ({
    moneyType: d.moneyType,
    text: d.text, raw: d.raw,
    segments: d.segments,
    textAssigned: d.textAssigned });
  if (page === "1")
    return tipsInsuffResourcesSkinData({
      moneyTypeArg: 3 });
  if (page === "2") {
    const first =
      tipsInsuffResourcesSkinData({
        moneyTypeArg: 4 });
    const closed =
      tipsInsuffResourcesSkinData({
        moneyTypeArg: 4,
        prev: prevOf(first),
        closed: true });
    return tipsInsuffResourcesSkinData({
      prev: prevOf(closed) });
  }
  return tipsInsuffResourcesSkinData({
    moneyTypeArg: 4 });
};
// 装备对比提示窗
// TipsEquipContrastView
// 覆盖层数据: 无参数未
// updateStr 空态; ?skinpage=
// 0/1/2 样本 (0=左极品 q3
// vs 右已装备 q5 type150
// wStar7 套装共鸣, 1=左
// type150 q0 底图隐藏且右
// 特效误用左 type 不出,
// 2=重复 updateStr 星行
// 累积两行)。
const contrastSide = (over = {}) => ({
  item: { wItemId: 100, topLine: "",
    wStar: 0, sourceStr: "",
    ...(over.item ?? {}) },
  cfg: { id: 100, name: "裁决之杖",
    type: 1, showQuality: 3,
    packageType: 1,
    staitcAttrs: [
      { type: 5, value: 10 },
      { type: 6, value: 20 },
      { type: 30, value: 5 } ],
    ...(over.cfg ?? {}) },
  ...(over.rest ?? {}) });
const buildTipsEquipContrastSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsEquipContrastSkinData({
      opened: false });
  if (page === "1")
    return tipsEquipContrastSkinData({
      left: contrastSide({
        cfg: { type: 150,
          showQuality: 0 } }),
      right: contrastSide({
        item: { wItemId: 200 },
        cfg: { id: 200, name: "骨玉权杖",
          showQuality: 4 } }) });
  if (page === "2") {
    const mk = (prev) =>
      tipsEquipContrastSkinData({
        left: contrastSide({
          item: { wStar: 3 },
          rest: { upstarRows: { 3: {
            attribute: [
              { type: 5, value: 6 }] } },
            bindLabHeight: 120 } }),
        right: contrastSide({
          item: { wItemId: 200 },
          cfg: { id: 200,
            name: "骨玉权杖",
            showQuality: 5 } }),
        prev });
    return mk(mk(null));
  }
  return tipsEquipContrastSkinData({
    left: contrastSide({
      item: { topLine: "5,3|30,2" },
      cfg: { suitId: 101,
        resonanceId: 7 },
      rest: {
        suitCfg: {
          NeedItemId: { 1: 100, 2: 101 },
          suitnum: 2,
          attr: [{ type: 5, value: 9 }] },
        ownedIds: [100],
        needNames: { 100: "裁决之杖",
          101: "圣战头盔" },
        resonanceCfg: { attr: [
          { itemid: 100,
            attr: [{ type: 30,
              value: 4 }] }] },
        equips: [{ wItemId: 100 }] } }),
    right: contrastSide({
      item: { wItemId: 200, wStar: 7 },
      cfg: { id: 200, name: "骨玉权杖",
        type: 150, showQuality: 5 },
      rest: { upstarRows: { 7: {
        attribute: [
          { type: 5, value: 12 }] } },
        bindLabHeight: 140 } }),
    xy: { x: 10, y: 20 } });
};
// 星级子件 TipsStarLevel
// 覆盖层数据: 无参数未赋值
// 空态 (common_xx 隐藏+底图);
// ?skinpage=0/1/2 样本 (0=
// wStar3 首颗 forge_xx1 可见,
// 1=wStar7 common_xx 可见,
// 2=forge 可见后只赋 vis=false
// 底图空星槽+图残留)。
const buildTipsStarLevelSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsStarLevelSkinData({});
  if (page === "1")
    return tipsStarLevelSkinData({
      starImg: "common_xx",
      starVis: true, rowWStar: 7 });
  if (page === "2")
    return tipsStarLevelSkinData({
      starVis: false,
      prev: tipsStarLevelSkinData({
        starImg: "forge_xx1",
        starVis: true }) });
  return tipsStarLevelSkinData({
    starImg: "forge_xx1",
    starVis: true, rowWStar: 3 });
};
// 属性飘字子件 TipsAttrItem
// 覆盖层数据: 无参数未赋值
// 空态 (皮肤默认 numsx_3/
// +1500/sx_num_p);
// ?skinpage=0/1/2 样本 (0=
// attrType1 numsx_11 +250,
// 1=attrType2 sx_num_j 死分支
// +-5, 2=Naoc 入池残留)。
const buildTipsAttrItemSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsAttrItemSkinData({});
  if (page === "1")
    return tipsAttrItemSkinData({
      attrType: 2, str: "numsx_4",
      attrNum: -5 });
  if (page === "2")
    return tipsAttrItemSkinData({
      destroyed: true,
      prev: tipsAttrItemSkinData({
        attrType: 1, str: "numsx_11",
        attrNum: 250 }) });
  return tipsAttrItemSkinData({
    attrType: 1, str: "numsx_11",
    attrNum: 250 });
};
// 装备提示窗 TipsEquipView
// 拆步一+二+三覆盖层数据:
// 无参数未赋值空态 (皮肤
// 默认 bag_piliangbg_1/星王
// 项链); ?skinpage=0..5
// 样本 (0=穿戴 [极]洗炼
// 合并+sourceStr undefined
// 照拼+剩余5, 1=StdItems
// 非 package setAttr 覆盖
// 正文+dup Tips7, 2=close
// 后名/bind 清空残留, 3=
// 药品缺 staitcAttrs setAttr
// 抛错名已赋 bind 残留, 4=
// 穿戴 wStar3 星行+紫字
// 标签, 5=bag 触屏 dup
// 拆分/使用双钮联动, 6=
// 穿戴套装 2/3+共鸣)。
const tipsEquipSampleRow = {
  id: 1001, name: "测试之剑",
  showQuality: 3, type: 10,
  packageType: 1,
  staitcAttrs: [
    { type: 5, value: 10 },
    { type: 30, value: 7 }],
  conds: [{ cond: 1, value: 80 }],
  desc: "一把剑",
  denyDeal: 1, denySell: 1,
  UseLimit: { CanUseCount: 9 } };
const tipsEquipWorn = () =>
  tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, topLine: "5,3" },
    stdRow: tipsEquipSampleRow,
    surplus: 5 });
const buildTipsEquipSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return tipsEquipSkinData({});
  if (page === "1")
    return tipsEquipSkinData({
      kind: "stdItems",
      item: { id: 2001, name: "材料",
        packageType: 0,
        showQuality: 5, type: 127,
        dup: 2, desc: "料" },
      prev: { ...tipsEquipWorn(),
        splitDataSet: false } });
  if (page === "2")
    return tipsEquipSkinData({
      closed: true,
      prev: tipsEquipWorn() });
  if (page === "3")
    return tipsEquipSkinData({
      kind: "stdItems",
      item: { id: 2002, name: "药",
        packageType: 0,
        showQuality: 1, type: 128 },
      prev: tipsEquipWorn() });
  if (page === "4")
    return tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001,
        bagType: 1, wStar: 3,
        sourceStr: "出处" },
      stdRow: tipsEquipSampleRow,
      surplus: 5, bindLabHeight: 100,
      upstarRowsFor: () => ({ 3: {
        attribute: [
          { type: 5, value: 6 }] } }) });
  if (page === "5")
    return tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001,
        btCount: 5 },
      stdRow: { ...tipsEquipSampleRow,
        dup: 2, isShowUseBtn: 1 },
      isTouch: true,
      bindLabHeight: 80 });
  if (page === "6")
    return tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001,
        bagType: 1, sourceStr: "" },
      stdRow: { ...tipsEquipSampleRow,
        suitId: 101, resonanceId: 7 },
      suitCfgFor: () => ({
        NeedItemId: [1001, 1002, 1003],
        suitnum: 3,
        attr: [{ type: 5,
          value: 20 }] }),
      resonanceCfgFor: () => ({
        attr: [{ itemid: 1001,
          attr: [{ type: 5,
            value: 1 }] }] }),
      stdItemFor: (id) => ({
        1001: { name: "测试之剑",
          suitId: 101 },
        1002: { name: "套装甲",
          suitId: 101 },
        1003: { name: "套装靴",
          suitId: 101 } })[id] ?? null,
      equips: [{ wItemId: 1001 }],
      suitEquips: [{ wItemId: 1002 }] });
  return tipsEquipWorn();
};
// 获得道具窗 GetPropsView
// 覆盖层数据: 无参数未赋值
// 空态 (皮肤默认描述/物品
// 名称); ?skinpage=0/1/2
// 样本 (0=商城 check1+挂机
// check0 隐查看 帧 default1,
// 1=consume 本体品质-1+空
// route 帧 undefined, 2=
// route 行缺失 setData 抛错
// 标题不赋)。
const buildGetPropsSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return getPropsSkinData({});
  if (page === "1")
    return getPropsSkinData({
      openArg: {
        consume: { type: 1, id: 5 },
        route: [] },
      itemInfoFor: () =>
        ["元宝", "", null, -1],
      openWindowFor: () => null });
  if (page === "2")
    return getPropsSkinData({
      openArg: {
        consume: [{ type: 0, id: 1 }],
        route: [1, 99] },
      itemInfoFor: () =>
        ["材料", "11001", "说明", 1],
      openWindowFor: (id) => id === 1
        ? { view: "app.BagView",
            WindowRoute: "bag",
            moudleName: "背包",
            tips: null }
        : null });
  return getPropsSkinData({
    openArg: {
      consume: [{ type: 0, id: 1001 }],
      route: [1, 2] },
    itemInfoFor: () =>
      ["测试材料", "11001",
       "材料说明", 3],
    openWindowFor: (id) => ({
      1: { view: "app.ShopView",
        WindowRoute: [1, 2],
        moudleName: "商城",
        tips: "未开放" },
      2: { view: "app.BagView",
        WindowRoute: "bag",
        moudleName: "挂机",
        tips: "等级不足",
        openParam: { level: 80 } },
    })[id] ?? null,
    checkAllOpen: () => false });
};
// 获得道具购买窗 GaimItemWin
// 覆盖层数据: 无参数未赋值
// 空态 (皮肤默认图/价格);
// ?skinpage=0/1/2 样本
// (0=途径3+购买组单价,
// 1=无 shopid 隐购买组+
// openParam 未开途径空,
// 2=ShopConfig 中间层缺
// 抛错 buyGrp 已显价格残留)。
const buildGaimItemSkinData =
  () => {
  const page = params.get("skinpage");
  if (page == null)
    return gaimItemSkinData({});
  if (page === "1")
    return gaimItemSkinData({
      openArgs: [1002],
      stdItemFor: () => ({
        name: "材料二", icon: 11002,
        showQuality: 1 }),
      routeCfgFor: () => ({
        itemdesc: "说明二",
        Route: [2] }),
      openWindowFor: (id) => id === 2
        ? { id: 2, view: "app.BagView",
            WindowRoute: ["bag"],
            icon: "get_icon_2",
            openParam: { level: 80 } }
        : null,
      checkOpen: () => false });
  if (page === "2")
    return gaimItemSkinData({
      openArgs: [{ itemId: 1003,
        needNum: 2 }],
      stdItemFor: () => ({
        name: "材料三", icon: 11003,
        showQuality: 2, iseffect: 1 }),
      routeCfgFor: () => ({
        itemdesc: "说明三",
        Route: [1],
        shopid: { shoptype: 1,
          Tabshop: 2, shopid: 3 } }),
      openWindowFor: (id) => id === 1
        ? { id: 1, view: "app.ShopView",
            WindowRoute: [[1, 2]],
            icon: "get_icon_1" }
        : null,
      shopCfgFor: () => {
        throw new Error("中间层缺"); } });
  return gaimItemSkinData({
    openArgs: [
      { itemId: 1001, needNum: 3 },
      { x: 100, y: 50 },
      { width: 800, height: 600 },
      8888 ],
    stdItemFor: () => ({
      name: "测试材料", icon: 11001,
      showQuality: 3, iseffect: 2 }),
    routeCfgFor: () => ({
      itemdesc: "材料说明",
      Route: [1, 2, 13, 99],
      shopid: { shoptype: 1,
        Tabshop: 2, shopid: 3 } }),
    openWindowFor: (id) => ({
      1: { id: 1, view: "app.ShopView",
        WindowRoute: [[1, 2]],
        icon: "get_icon_1" },
      2: { id: 2, view: "app.BagView",
        WindowRoute: ["bag"],
        icon: "get_icon_2",
        openParam: { level: 80 } },
      13: { id: 13,
        view: "app.FirstChargeView",
        WindowRoute: [null],
        icon: "get_icon_13" },
    })[id] ?? null,
    checkOpen: () => true,
    firstChargeFor: () => ({
      info: { sum: 1, state: 3 } }),
    shopCfgFor: () => ({
      shoptype: 1, Tabshop: 2,
      shopid: 3, Maxbatchbuy: 50,
      price: { type: 1, id: 5,
        count: 500 } }),
    itemInfoFor: () => ["元宝"] });
};
// 礼包选择窗 CommonGiftSelectWin
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=select 三项点选第二项,
// 1=行无 select 列表残留空,
// 2=open 假值残留重跑勾清
// curItemData 残留)。
const giftSelectSampleRows = {
  2001: { select: [
    { index: 0, item:
      { type: 0, id: 1001, count: 1 } },
    { index: 1, item:
      { type: 0, id: 1002, count: 5 } },
    { index: 2, item:
      { type: 1, id: 5, count: 100 } } ] },
  1001: { showQuality: 3, icon: 11001 },
  1002: { showQuality: 4, icon: 11002,
    iseffect: 2 },
  2002: { name: "无选择礼包" } };
const buildGiftSelectSkinData =
  (page) => {
  const stdItemFor = (id) =>
    giftSelectSampleRows[id] ?? null;
  const itemInfoFor = (type) =>
    type === 1
      ? ["元宝", "money_icon"] : null;
  if (page == null || page === -1)
    return giftSelectSkinData({});
  if (page === 1 || page === "1")
    return giftSelectSkinData({
      openArgs: [2002],
      stdItemFor, itemInfoFor });
  const prev = giftSelectSkinData({
    openArgs: [2001,
      { series: { hi: 1, lo: 2 } }],
    stdItemFor, itemInfoFor,
    clicks: [{ selectedIndex: 1 }] });
  if (page === 2 || page === "2")
    return giftSelectSkinData({
      openArgs: [0, null],
      stdItemFor, itemInfoFor, prev });
  return prev;
};
// 礼包展示窗 ShowGiftView
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=rewards 四项, 1=open
// 空数组赋空列表, 2=open
// 假值残留列表标题不清)。
const giftShowSampleRows = {
  1001: { showQuality: 3, icon: 11001 },
  1002: { showQuality: 4, icon: 11002,
    iseffect: 2 } };
const giftShowSampleRewards = [
  { type: 0, id: 1001, count: 1 },
  { type: 0, id: 1002, count: 5 },
  { type: 1, id: 5, count: 100 },
  { type: 0, id: 1001, count: 2 } ];
const buildGiftShowSkinData =
  (page) => {
  const stdItemFor = (id) =>
    giftShowSampleRows[id] ?? null;
  const itemInfoFor = (type) =>
    type === 1
      ? ["元宝", "money_icon"] : null;
  if (page == null || page === -1)
    return giftShowSkinData({});
  if (page === 1 || page === "1")
    return giftShowSkinData({
      openArgs: [[]],
      stdItemFor, itemInfoFor });
  const prev = giftShowSkinData({
    openArgs: [giftShowSampleRewards],
    stdItemFor, itemInfoFor });
  if (page === 2 || page === "2")
    return giftShowSkinData({
      openArgs: [0],
      stdItemFor, itemInfoFor, prev });
  return prev;
};

// 通用对话框基类 CommonDialog
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=标题+舞台尺寸+OnAdded,
// 1=hideBtn/topBtn 赋 false
// 恒真关按钮隐藏+定时,
// 2=OnRemoved 显形他人+
// closeBtn 重复绑泄漏)。
const buildCommonDialogSkinData =
  (page) => {
  if (page == null || page === -1)
    return commonDialogSkinData({});
  if (page === 1 || page === "1")
    return commonDialogSkinData({
      events: [
        { type: "setHideBtn",
          value: false },
        { type: "setTopBtn",
          value: false },
        { type: "setReturnButton",
          btn: "btnSample" },
        { type: "childrenCreated",
          stageWidth: 1280,
          stageHeight: 720,
          parentPresent: true,
          stage: true },
        { type: "onAdded",
          target: "sampleTarget" } ] });
  const prev = commonDialogSkinData({
    seedList: [{ id: "other",
      maskVisible: true }],
    events: [
      { type: "setTitle",
        value: "合成标题", stage: true },
      { type: "childrenCreated",
        stageWidth: 1280,
        stageHeight: 720,
        parentPresent: true,
        stage: true },
      { type: "onAdded",
        target: "sampleTarget" } ] });
  if (page === 2 || page === "2")
    return commonDialogSkinData({
      prev,
      events: [{ type: "onRemoved" }] });
  return prev;
};
// 页签皮肤组 CommonTarBtn*
// 覆盖层数据: 无参数未赋值
// 空态 (WinSkin2 默认);
// ?skinpage=0/1/2 样本
// (0=hc_tab_hc 选中 down,
// 1=data null 照拼 null1/2,
// 2=prev 重赋空串拼 1/2)。
const buildCommonTarBtnSkinData =
  (page) => {
  if (page == null || page === -1)
    return commonTarBtnSkinData({});
  if (page === 1 || page === "1")
    return commonTarBtnSkinData({
      data: null, hasData: true });
  const prev = commonTarBtnSkinData({
    data: "hc_tab_hc", hasData: true,
    selected: true });
  if (page === 2 || page === "2")
    return commonTarBtnSkinData({
      data: "", hasData: true, prev });
  return prev;
};
// 转生提示窗 RoleCircleTipsView
// 覆盖层数据: 无参数未赋值
// 空态 (两空组); ?skinpage=0/1/2
// 样本 (0=open 传0 播特效,
// 1=点热区关窗开 RoleView[2,0],
// 2=getZSRed 红点弹窗判定)。
const buildCircleTipsSkinData =
  (page) => {
  if (page == null || page === -1)
    return circleTipsSkinData({});
  if (page === 1 || page === "1")
    return circleTipsSkinData({
      events: [{ type: "open", arg: 0 },
        { type: "click",
          target: "closeGrp", timer: 5000,
          roleViewOpen: false }] });
  if (page === 2 || page === "2")
    return circleTipsSkinData({
      events: [{ type: "getZSRed",
        hasPlayer: true, hasPropSet: true,
        circle: 0, level: 80, openDay: 10,
        next: { levellimit: 80,
          openday: 1,
          item1: { type: 1, id: 1,
            count: 5 } },
        itemsHave: [5], timer: 1000,
        cd: 0 },
        { type: "open", arg: 0 }] });
  return circleTipsSkinData({
    events: [{ type: "open", arg: 0 }] });
};
// 通用确认窗 CommonViewSkin 三宿主
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=Jump 智能回收前往查看,
// 1=UseItem 确认用物,
// 2=GoToMap 驻守点确定 noop)。
const buildCommonViewSkinData =
  (page) => {
  if (page == null || page === -1)
    return commonViewSkinData({});
  if (page === 1 || page === "1")
    return commonViewSkinData({
      host: "useitem", events: [
        { type: "init" },
        { type: "open", arg: 1001,
          item: { id: 1001,
            name: "样本物品" } },
        { type: "click",
          target: "btnCofim",
          bagItem: { series: 42,
            wItemId: 1001 } }] });
  if (page === 2 || page === "2")
    return commonViewSkinData({
      host: "gotomap", events: [
        { type: "init" },
        { type: "open", arg: 1800,
          sceneName: "样本地图" },
        { type: "click",
          target: "btnCofim" }] });
  return commonViewSkinData({
    host: "jump", events: [
      { type: "init" },
      { type: "open",
        arg: COMMON_VIEW_COMMON217,
        arg2: "app.SetUpView",
        arg3: [6] }] });
};
// 版本更新窗 VersionUpdateSkin
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=case21开窗, 1=点确定reload
// 只透出不真刷新, 2=close)。
const buildVersionUpdateSkinData =
  (page) => {
  if (page == null || page === -1)
    return versionUpdateSkinData({});
  if (page === 1 || page === "1")
    return versionUpdateSkinData({
      events: [{ type: "openView",
          viaNoticeCase21: true,
          stageWidth: 1280,
          stageHeight: 720 },
        { type: "click",
          target: "closeBtn" }] });
  if (page === 2 || page === "2")
    return versionUpdateSkinData({
      events: [{ type: "openView",
          stageWidth: 1280,
          stageHeight: 720 },
        { type: "close" }] });
  return versionUpdateSkinData({
    events: [{ type: "openView",
      viaNoticeCase21: true,
      stageWidth: 1280,
      stageHeight: 720 }] });
};
// 活动通用提示窗
// ActivityCommonViewSkin 四宿主
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=活动说明, 1=战令未开,
// 2=驻守点知道了关窗)。
const buildActivityCommonSkinData =
  (page) => {
  if (page == null || page === -1)
    return activityCommonSkinData({});
  if (page === 1 || page === "1")
    return activityCommonSkinData({
      host: "war",
      events: [{ type: "init" },
        { type: "open", arg: 3 }] });
  if (page === 2 || page === "2")
    return activityCommonSkinData({
      host: "defend",
      events: [{ type: "init" },
        { type: "open", arg: 605,
          sceneName: "比奇城" },
        { type: "click",
          target: "closeBtn" }] });
  return activityCommonSkinData({
    events: [{ type: "init" },
      { type: "open", arg: 7,
        config: { description:
          "活动说明样本" } }] });
};











// common 物品格皮肤组七皮肤
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=ItemBase userItem 星5极品,
// 1=SynthesisItemBase count
// 永不显, 2=data 假清格)。
const buildItemCellSkinData =
  (page) => {
  if (page == null || page === -1)
    return itemCellSkinData({});
  const stdItem = { showQuality: 3,
    icon: 11001, iseffect: 1,
    itemEff: 7, type: 1 };
  if (page === 1 || page === "1")
    return itemCellSkinData({
      host: "SynthesisItemBase",
      event: "dataChanged",
      data: { id: 100, type: 0,
        count: 123456 }, stdItem });
  const prev = itemCellSkinData({
    event: "dataChanged",
    dataKind: "userItem",
    data: { wStar: 5, wItemId: 100,
      topLine: "x", btCount: 123456 },
    stdItem });
  if (page === 2 || page === "2")
    return itemCellSkinData({
      event: "dataChanged", data: null,
      prev });
  return prev;
};
// common 进度条/红点皮肤组
// 五皮肤覆盖层数据: 无参数
// 未赋值空态; ?skinpage=0/1/2
// 样本 (0=bar3 slash 50/200,
// 1=bar3 percent 夹满,
// 2=RedDot 橙点显, 皮肤文件
// 随页切换)。
const buildBarRedDotSkinData =
  (page) => {
  if (page == null || page === -1)
    return barRedDotSkinData({});
  if (page === 1 || page === "1")
    return barRedDotSkinData({
      event: "progress",
      params: { labelKind: "percent",
        maximum: 100, value: 130,
        hostWidth: 298, hostHeight: 15 } });
  if (page === 2 || page === "2")
    return barRedDotSkinData({
      skin: "RedDotSkin",
      event: "updateShow",
      params: { result: 2 } });
  return barRedDotSkinData({
    event: "progress",
    params: { labelKind: "slash",
      maximum: 200, value: 50,
      hostWidth: 324, hostHeight: 20 } });
};
// common Btn*Skin 组三十二
// 皮肤覆盖层数据: 无参数
// 未赋值空态; ?skinpage=0/1/2
// 样本 (0=Btn9 label 使 用,
// 1=Btn24 Toggle 选中 down,
// 2=Btn15 BtnItem lock+select,
// 皮肤文件随页切换)。
const buildBtnSkinData =
  (page) => {
  if (page == null || page === -1)
    return btnSkinData({});
  if (page === 1 || page === "1")
    return btnSkinData({
      skin: "Btn24Skin",
      event: "setSelected",
      params: { value: true },
      prev: btnSkinData({
        skin: "Btn24Skin",
        event: "setLabel",
        params: { value: "页签" } }) });
  if (page === 2 || page === "2")
    return btnSkinData({
      skin: "Btn15Skin",
      event: "setData",
      params: { data: { ZbzdY: 1,
        isOpen: 0, select: 1,
        data: { name: "25级打宝" } } } });
  return btnSkinData({
    event: "setLabel",
    params: { value: "使 用" } });
};
// common MainBtn*Skin 组八
// 皮肤覆盖层数据: 无参数
// 未赋值空态; ?skinpage=0/1/2
// 样本 (0=MainBtn3 setButton
// Info 角色, 1=MainBtnSkin
// 跨服 ingGrp 显, 2=MainBtn5
// updateRed 橙点, 皮肤文件
// 随页切换)。
const buildMainBtnSkinData =
  (page) => {
  if (page == null || page === -1)
    return mainBtnSkinData({});
  if (page === 1 || page === "1")
    return mainBtnSkinData({
      skin: "MainBtnSkin",
      event: "setIngGrp",
      params: {
        icon: "icon_kaifuzhanchang",
        visible: true,
        timeText: "进行中" } });
  if (page === 2 || page === "2")
    return mainBtnSkinData({
      skin: "MainBtn5Skin",
      event: "updateRed",
      params: { checkOpen: true,
        redValue: 2 },
      prev: mainBtnSkinData({
        skin: "MainBtn5Skin",
        event: "setButtonInfo",
        params: { configid: 42,
          icon: "btn_haoyou",
          config: { view: "FriendView" },
          listeners: ["red:friend"],
          getRed: ["app.FriendMgr",
            "getRed"] } }) });
  return mainBtnSkinData({
    event: "setButtonInfo",
    params: { configid: 5,
      icon: "m_icon_juese",
      lab: "icont_juese",
      config: { str: "角色",
        view: "RoleView" } } });
};
// common 其余按钮小皮肤组
// 十一皮肤覆盖层数据: 无参数
// 未赋值空态; ?skinpage=0/1/2
// 样本 (0=CommonBtn
// setImagePath btn_js_zb,
// 1=ShortcutKeyBtn id6+effect
// 显, 2=ChatBtnMenu
// dataChanged, 皮肤文件随页
// 切换)。
const buildMiscBtnSkinData =
  (page) => {
  if (page == null || page === -1)
    return miscBtnSkinData({});
  if (page === 1 || page === "1")
    return miscBtnSkinData({
      skin: "ShortcutKeyBtnSkin",
      event: "setEffectBg",
      params: { value: true },
      prev: miscBtnSkinData({
        skin: "ShortcutKeyBtnSkin",
        event: "setId",
        params: { value: 6 } }) });
  if (page === 2 || page === "2")
    return miscBtnSkinData({
      skin: "ChatBtnMenuSkin",
      event: "dataChanged",
      params: { data: "chat_t_2_1" } });
  return miscBtnSkinData({
    event: "setImagePath",
    params: { value: "btn_js_zb" } });
};
// common 窗框小皮肤组
// 十一皮肤覆盖层数据: 无参数
// 未赋值空态; ?skinpage=0/1/2
// 样本 (0=ViewBgWin1
// setTitle 首领, 1=UIView
// Frame default5+setTitle
// 成就, 2=UIViewFrame2
// default4+setTitle 快捷键
// 隐标题, 皮肤文件随页切换)。
const buildViewFrameSkinData =
  (page) => {
  if (page == null || page === -1)
    return viewFrameSkinData({});
  if (page === 1 || page === "1")
    return viewFrameSkinData({
      skin: "UIViewFrameSkin",
      event: "setTitle",
      params: { value: "成就" },
      prev: viewFrameSkinData({
        skin: "UIViewFrameSkin",
        event: "setCurrentState",
        params: { value: "default5" } }) });
  if (page === 2 || page === "2")
    return viewFrameSkinData({
      skin: "UIViewFrameSkin2",
      event: "setTitle",
      params: { value: "快捷键" },
      prev: viewFrameSkinData({
        skin: "UIViewFrameSkin2",
        event: "setCurrentState",
        params: { value: "default4" } }) });
  return viewFrameSkinData({
    event: "setTitle",
    params: { value: "首领" } });
};
// common 其余控件小皮肤组
// 七皮肤覆盖层数据: 无参数
// 未赋值空态; ?skinpage=0/1/2
// 样本 (0=CheckBox2 selected,
// 1=moneyPanel setData+setCount,
// 2=MonsterTalk open,
// 皮肤文件随页切换)。
const buildCommonControlSkinData =
  (page) => {
  if (page == null || page === -1)
    return commonControlSkinData({});
  if (page === 1 || page === "1")
    return commonControlSkinData({
      skin: "moneyPanelSkin",
      event: "setCount",
      params: { value: "1,000" },
      prev: commonControlSkinData({
        skin: "moneyPanelSkin",
        event: "setData",
        params: { value: 4, hover: true,
          row: { id: 4, icon: "x",
            description: "元宝" } } }) });
  if (page === 2 || page === "2")
    return commonControlSkinData({
      skin: "MonsterTalkSkin",
      event: "openTalk",
      params: { text: "小心前方",
        x: 100, y: 200 } });
  return commonControlSkinData({
    event: "setSelected",
    params: { value: true,
      label: "CheckBox" } });
};
// web 根目录小皮肤组十二皮肤
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=Btn23 selectJob gameMode1,
// 1=bloodBarSkin5 setValue,
// 2=GameFightScene mapBg,
// 皮肤文件随页切换)。
const buildRootSkinData =
  (page) => {
  if (page == null || page === -1)
    return rootSkinData({
      skin: "Btn23Skin" });
  if (page === 1 || page === "1")
    return rootSkinData({
      skin: "bloodBarSkin5",
      event: "setValue",
      params: { value: 58,
        maximum: 199 } });
  if (page === 2 || page === "2")
    return rootSkinData({
      skin: "GameFightSceneSkin",
      event: "mapBg",
      params: { visible: true,
        x: 0, y: 0 } });
  return rootSkinData({
    skin: "Btn23Skin",
    event: "selectJob",
    params: { gameMode: 1,
      borrowLabel: "战士" } });
};
// eui_skins 根目录默认主题
// 小皮肤组十皮肤覆盖层数据:
// 无参数未赋值空态;
// ?skinpage=0/1/2 样本
// (0=RadioButton setSelected,
// 1=TextInput prompt,
// 2=Scroller scroll 溢出,
// 皮肤文件随页切换)。
const buildEuiDefaultSkinData =
  (page) => {
  if (page == null || page === -1)
    return euiDefaultSkinData({
      skin: "skins.RadioButtonSkin" });
  if (page === 1 || page === "1")
    return euiDefaultSkinData({
      skin: "TextInputSkin",
      event: "setText",
      params: { text: "",
        prompt: "请输入" } });
  if (page === 2 || page === "2")
    return euiDefaultSkinData({
      skin: "skins.ScrollerSkin",
      event: "scroll",
      params: { viewportW: 100,
        viewportH: 100,
        contentW: 100,
        contentH: 300 } });
  return euiDefaultSkinData({
    skin: "skins.RadioButtonSkin",
    event: "setSelected",
    params: { selected: true,
      label: "自动" } });
};
// CreateRole 目录四皮肤覆盖层
// 数据: 无参数未赋值空态;
// ?skinpage=0/1/2 样本
// (0=CreateRole2 open 法师女,
// 1=SwitchPlayerItem dataChanged,
// 2=ChangeName open,
// 皮肤文件随页切换)。
const buildCreateRoleSkinData =
  (page) => {
  if (page == null || page === -1)
    return createRoleSkinData({});
  if (page === 1 || page === "1")
    return createRoleSkinData({
      skin: "SwitchPlayerItemSkin",
      event: "dataChanged",
      params: { data: { name: "合成侠客",
        job: 2, sex: 1, level: 80,
        zsLevel: 3, guildName: "",
        select: true } } });
  if (page === 2 || page === "2")
    return createRoleSkinData({
      skin: "ChangeNameViewSkin",
      event: "open",
      params: { itemID: 99,
        text: "新名字" } });
  return createRoleSkinData({
    event: "open",
    params: { showClose: 1, job: 2,
      sex: 1, nickName: "合成侠客" } });
};
// inspire 目录两皮肤覆盖层
// 数据: 无参数未赋值空态;
// ?skinpage=0/1/2 样本
// (0=Inspire open 双件真实
// 成本, 1=InspireItem setData
// 元宝档, 2=InspireItem
// ihUJ 绑金档, 皮肤文件随页
// 切换; value/times 合成)。
const INSPIRE_TABLES = {
  numericalIcon: {
    2: { icon: 13009 },
    4: { icon: 13123 } } };
const buildInspireSkinData =
  (page) => {
  if (page == null || page === -1)
    return inspireSkinData({});
  if (page === 1 || page === "1")
    return inspireSkinData({
      skin: "InspireItemSkin",
      event: "setData",
      params: { type: 2, value: 10,
        times: 5,
        costs: INSPIRE_REAL_COSTS[1],
        tables: INSPIRE_TABLES } });
  if (page === 2 || page === "2")
    return inspireSkinData({
      skin: "InspireItemSkin",
      event: "setData",
      params: { type: 1, value: 10,
        times: 4, ihUJ: true,
        costs: INSPIRE_REAL_COSTS[0],
        tables: INSPIRE_TABLES } });
  return inspireSkinData({
    event: "open",
    params: { tables: INSPIRE_TABLES,
      config: { inspire: [
        { costs: INSPIRE_REAL_COSTS[0] },
        { costs: INSPIRE_REAL_COSTS[1] } ] },
      infoItems: [
        { type: 1, value: 10, times: 5 },
        { type: 2, value: 10, times: 5 } ] } });
};
// changePowerful 目录两皮肤
// 覆盖层数据: 无参数未赋值
// 空态; ?skinpage=0/1/2 样本
// (0=主窗 open 真实配置四
// tag, 1=Item tag1 zs0,
// 2=Item tag1 zs4 关闭/开启
// 互换, 皮肤文件随页切换;
// 玩家等级/转生合成)。
const CP_PLAYER = { level: 50,
  zsLevel: 0, openDay: 10,
  vip: 0, office: 0,
  smLevel: 0, ngLevel: 0 };
const buildChangePowerfulSkinData =
  (page) => {
  if (page == null || page === -1)
    return changePowerfulSkinData({});
  if (page === 1 || page === "1")
    return changePowerfulSkinData({
      skin: "ChangePowerfulItemSkin",
      event: "dataChanged",
      params: { data: 1,
        player: CP_PLAYER } });
  if (page === 2 || page === "2")
    return changePowerfulSkinData({
      skin: "ChangePowerfulItemSkin",
      event: "dataChanged",
      params: { data: 1,
        player: { ...CP_PLAYER,
          zsLevel: 4 } } });
  return changePowerfulSkinData({
    event: "open",
    prev: changePowerfulSkinData({
      event: "initUI" }),
    params: { player: CP_PLAYER } });
};
// gonggao 目录两皮肤覆盖层数据:
// 无参数未赋值空态; ?skinpage=0/1/2
// 样本 (0=GongGao open 合成公告文,
// 1=ShengQu initUI 清空, 2=ShengQu
// 未 initUI 默认宵禁文案, 皮肤文件
// 随页切换)。
const buildGonggaoSkinData = (page) => {
  if (page == null || page === -1)
    return gonggaoSkinData({});
  if (page === 1 || page === "1")
    return gonggaoSkinData({
      skin: "ShengQuNoticeWinSkin",
      event: "initUI" });
  if (page === 2 || page === "2")
    return gonggaoSkinData({
      skin: "ShengQuNoticeWinSkin" });
  return gonggaoSkinData({
    event: "open",
    prev: gonggaoSkinData({
      event: "initUI" }),
    params: {
      text: "|C:0x28ee01&T:样本公告|"
        + "合成文本核对赋值" } });
};
// mainserverinfo 一皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=开服30天
// 合服1次版25, 1=开服7天合服行不拼
// 版1, 2=三字段全0空文; 配置表真实
// serverInfoConf, 未加载传 null 计数)。
const MSI_CONF_FALLBACK = {
  1: { openserverday: 1,
    ServerInfo: "样本版本一" },
  8: { openserverday: 8,
    ServerInfo: "样本版本八" },
  25: { openserverday: 25,
    ServerInfo: "样本版本二十五" },
};
const buildMainServerInfoSkinData = (page) => {
  if (page == null || page === -1)
    return mainServerInfoSkinData({});
  const conf = configTables?.serverInfoConf
    ?? MSI_CONF_FALLBACK;
  const open = (params) => mainServerInfoSkinData({
    event: "open",
    prev: mainServerInfoSkinData({
      event: "initUI" }),
    params: { ...params,
      serverInfoConfig: conf } });
  if (page === 1 || page === "1")
    return open({ serverID: 2,
      sectionOpenDay: 7, combineServerCount: 3 });
  if (page === 2 || page === "2")
    return open({});
  return open({ serverID: 2,
    sectionOpenDay: 30, combineServerCount: 1 });
};
// caution 一皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=普通确认
// type0 check 隐, 1=合成确认 type1
// check 显+钮名标题覆盖, 2=content
// 子件 200x100 文案隐)。
const buildCautionSkinData = (page) => {
  if (page == null || page === -1)
    return cautionSkinData({});
  const opened = () => cautionSkinData({
    event: "open",
    prev: cautionSkinData({
      event: "initUI" }) });
  if (page === 1 || page === "1")
    return cautionSkinData({
      event: "show", prev: opened(),
      params: { text: "样本合成确认文本",
        cautionType: 1, callback: "composeFn",
        options: { btnName: "合 成",
          title: "合成提示" } } });
  if (page === 2 || page === "2")
    return cautionSkinData({
      event: "setCautionContent",
      prev: opened(),
      params: { contentSkin: "SampleSkin",
        contentWidth: 200, contentHeight: 100,
        callback: "confirmFn" } });
  return cautionSkinData({
    event: "show", prev: opened(),
    params: { text: "|C:0xFFFFFF&T:样本确认文本|",
      callback: "confirmFn",
      callback2: "cancelFn" } });
};
// guanzhi 一皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=自己官职1
// 转生等级够红点显, 1=自己官职0无当前
// 行等级不够, 2=他人官职28满级只读;
// 配置表真实 OfficeConfig, 未加载用
// 样本行兜底)。
const GZ_ROWS_FALLBACK = {
  1: { officelevel: 1, circle: 0,
    levellimit: 30,
    attribute: [{ type: 5, value: 20 },
      { type: 76, value: 0 },
      { type: 77, value: 1 },
      { type: 141, value: 100 }],
    consume: [{ type: 2, id: 2, count: 1000 },
      { type: 0, id: 994, count: 5 }] },
  2: { officelevel: 2, circle: 1,
    levellimit: 40,
    attribute: [{ type: 5, value: 45 },
      { type: 76, value: 0 },
      { type: 77, value: 2 },
      { type: 141, value: 200 }],
    consume: [{ type: 2, id: 2, count: 5000 },
      { type: 0, id: 995, count: 6 }] },
  28: { officelevel: 28, circle: 10,
    levellimit: 120,
    attribute: [{ type: 5, value: 2350 },
      { type: 76, value: 23 },
      { type: 77, value: 52 },
      { type: 141, value: 3300 },
      { type: 84, value: 1600 }],
    consume: [{ type: 2, id: 2,
      count: 1000000 }] },
};
const buildGuanzhiSkinData = (page) => {
  if (page == null || page === -1)
    return guanzhiSkinData({});
  const tables = configTables ?? {
    officeRow: (lv) =>
      GZ_ROWS_FALLBACK[lv] ?? null,
    getItemRouteRow: (id) => id === 932
      ? { itemid: 932, Route: [13, 4, 10, 1],
          itemstr: "获取绑金" } : null,
    costNameIcon: (type, id) => ({
      icon: type === 2 ? "icon_bindgold"
        : `icon_${id}` }),
  };
  const open = (host, params) =>
    guanzhiSkinData({ host, event: "open",
      prev: guanzhiSkinData(
        { host, event: "initUI" }),
      params: { tables, ...params } });
  if (page === 1 || page === "1")
    return open("app.GuanZhiView",
      { office: 0, circle: 0, level: 10,
        balances: {} });
  if (page === 2 || page === "2")
    return open("app.OtherPlayerGuanZhiView",
      { office: 28 });
  return open("app.GuanZhiView",
    { office: 1, circle: 1, level: 40,
      balances: { "2:2": 5000,
        "0:995": 6 } });
};
// zhuanzhi 一皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=模式0 转职
// 法师女 CD 未到, 1=模式1 转性隐职业
// 组, 2=模式0 无 CD 战士男; 配置表真实
// TransferConfig, 未加载用真实值兜底)。
const buildZhuanzhiSkinData = (page) => {
  if (page == null || page === -1)
    return zhuanzhiSkinData({});
  const open = (params) =>
    zhuanzhiSkinData({ event: "open",
      prev: zhuanzhiSkinData(
        { event: "initUI", params }),
      params: { tables: configTables,
        ...params } });
  const nowSec = Math.floor(Date.now() / 1000);
  if (page === 1 || page === "1")
    return open({ gameMode: 1, curJob: 1,
      curSex: 0, zhuanZhiCD: 0,
      serverTimeSec: nowSec });
  if (page === 2 || page === "2")
    return open({ gameMode: 0, curJob: 1,
      curSex: 0, zhuanZhiCD: 0,
      serverTimeSec: nowSec });
  return open({ gameMode: 0, curJob: 2,
    curSex: 1, zhuanZhiCD: nowSec + 90061,
    serverTimeSec: nowSec });
};
// shacheng 一皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=act13 沙巴克
// 周三 CD+城主双副位, 1=act41 首沙,
// 2=act26 跨服周日; 配置表真实活动行,
// 未加载用真实值兜底)。
const buildShachengSkinData = (page) => {
  if (page == null || page === -1)
    return shachengSkinData({});
  const open = (params) =>
    shachengSkinData({ event: "open",
      prev: shachengSkinData(
        { event: "initUI", params }),
      params: { tables: configTables,
        ...params } });
  if (page === 1 || page === "1")
    return open({ sectionOpenDay: 3, level: 60,
      serverTimeMs:
        new Date(2027, 0, 4, 19, 10).getTime() });
  if (page === 2 || page === "2")
    return open({ sectionOpenDay: 30, level: 1,
      isCross: true,
      serverTimeMs:
        new Date(2027, 0, 3, 19, 10).getTime() });
  let d = open({ sectionOpenDay: 10, level: 60,
    serverTimeMs:
      new Date(2026, 11, 30, 19, 10).getTime() });
  d = shachengSkinData({ event: "updateName",
    prev: d, params: { guildName: "黑白楼" } });
  return shachengSkinData({
    event: "updateTab1Info", prev: d,
    params: { entries: [
      { type: 4, otherInfo: { name: "城主甲" } },
      { type: 3, otherInfo: { name: "副乙" } },
      { type: 3, otherInfo: { name: "副丙" } },
    ] } });
};
// ghostauto 一皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=未勾元宝
// 神魔结晶+加两级, 1=勾元宝代替+
// 下限钳制, 2=lvMin=lvMax=10+确定
// 透出; 配置表真实 demons 行,
// 未加载用真实值兜底)。
const buildGhostAutoSkinData = (page) => {
  if (page == null || page === -1)
    return ghostAutoSkinData({});
  const open = (params) =>
    ghostAutoSkinData({ event: "open",
      prev: ghostAutoSkinData(
        { event: "initUI", params }),
      params: { tables: configTables,
        ...params } });
  const tap = (d, target) =>
    ghostAutoSkinData({ event: "tap",
      prev: d, params: { target } });
  if (page === 1 || page === "1") {
    const d = open({ id: 2, name: "穿杨",
      lvMin: 1, lvMax: 10, checkYes: true });
    return tap(d, "jianBtn");
  }
  if (page === 2 || page === "2") {
    let d = open({ id: 5, name: "强身",
      lvMin: 10, lvMax: 10 });
    d = tap(d, "addBtn");
    return tap(d, "sureBtn");
  }
  let d = open({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10 });
  d = tap(d, "addBtn");
  return tap(d, "addBtn");
};
// setupdropdown 四皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=保护下拉
// hp1 写死回城+存量58纠正透出,
// 1=保护下拉展开选随机 send_17_5
// 透出, 2=AI 下拉展开选回城不发包;
// 配置表真实 SkillConf 55/58,
// 未加载用真实值兜底)。
const buildSetupDropdownSkinData = (page) => {
  if (page == null || page === -1)
    return setupDropdownSkinData({});
  const ev = (d, event, params = {}) =>
    setupDropdownSkinData({
      skin: d.skinName, event, prev: d,
      params: { tables: configTables,
        ...params } });
  if (page === 1 || page === "1") {
    let d = setupDropdownSkinData(
      { event: "init" });
    d = ev(d, "setData", { items: [55, 58] });
    d = ev(d, "tap");
    return ev(d, "listSelect", { item: 58 });
  }
  if (page === 2 || page === "2") {
    let d = setupDropdownSkinData({
      skin: "SetAIDropDownSkin",
      event: "init" });
    d = ev(d, "setData", { items: [55, 58] });
    d = ev(d, "tap");
    return ev(d, "listSelect", { item: 55 });
  }
  const d = setupDropdownSkinData(
    { event: "init" });
  return ev(d, "protectDefaults",
    { which: "hp1", stored: 58 });
};
// teammainadd 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=小队条
// open+update 三成员 setData 空恒
// 旧文, 1=邀请窗输入带空格确认
// 原文发包透出, 2=邀请窗纯空白
// 确认无操作)。
const buildTeamMainAddSkinData = (page) => {
  if (page == null || page === -1)
    return teamMainAddSkinData({});
  const ev = (d, event, params = {}) =>
    teamMainAddSkinData({
      skin: d.skinName, event, prev: d, params });
  if (page === 1 || page === "1") {
    let d = teamMainAddSkinData({
      skin: "TeamAddViewSkin", event: "initUI" });
    d = ev(d, "open");
    d = ev(d, "input", { text: " 样本甲 " });
    return ev(d, "confirm");
  }
  if (page === 2 || page === "2") {
    let d = teamMainAddSkinData({
      skin: "TeamAddViewSkin", event: "initUI" });
    d = ev(d, "open");
    d = ev(d, "input", { text: "   " });
    return ev(d, "confirm");
  }
  let d = teamMainAddSkinData({ event: "initUI" });
  d = ev(d, "open");
  return ev(d, "updateNearTeamList", {
    myTeamList: [{ roleId: 1 }, { roleId: 2 },
      { roleId: 3 }] });
};
// crystalidentify 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=鉴定窗
// open actID3 混合开放 null 占位,
// 1=鉴定项 id1 超值鉴定 gold0 消耗隐,
// 2=鉴定项 id4 不限次数货币不足红)。
const buildCrystalIdentifySkinData = (page) => {
  if (page == null || page === -1)
    return crystalIdentifySkinData({});
  const ev = (d, event, params = {}) =>
    crystalIdentifySkinData({
      skin: d.skinName, event, prev: d, params });
  if (page === 1 || page === "1") {
    const d = crystalIdentifySkinData({
      skin: "CrystalIdentifyItemSkin",
      event: "childrenCreated" });
    return ev(d, "dataChanged", {
      data: { type: 3, id: 1, idx: 0,
        tips: "可获得80万多倍经验" } });
  }
  if (page === 2 || page === "2") {
    const d = crystalIdentifySkinData({
      skin: "CrystalIdentifyItemSkin",
      event: "childrenCreated" });
    return ev(d, "dataChanged", {
      data: { type: 3, id: 4, idx: 3,
        tips: "可获得80万多倍经验" },
      moneyBalance: 100 });
  }
  const d = crystalIdentifySkinData(
    { event: "initUI" });
  return ev(d, "open", { actID: 3,
    checkOpen: [true, false, true, true] });
};
// growway 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=成长窗
// open 首项仅 desc, 1=成长项
// 标题+items, 2=成长项三段齐;
// 合成样本配置, 真实表 check 注入)。
const buildGrowWaySkinData = (page) => {
  if (page == null || page === -1)
    return growWaySkinData({});
  const ev = (d, event, params = {}) =>
    growWaySkinData({
      skin: d.skinName, event, prev: d, params });
  if (page === 1 || page === "1")
    return growWaySkinData({
      skin: "GrowWayRendererSkin",
      event: "dataChanged",
      params: { data: 3 } });
  if (page === 2 || page === "2")
    return growWaySkinData({
      skin: "GrowWayRendererSkin",
      event: "dataChanged",
      params: { data: 5 } });
  const d = growWaySkinData(
    { event: "initUI" });
  return ev(d, "open");
};
// timing 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=Win1 open
// 合成行1 奖励两格, 1=Win2 open 合成
// 行2, 2=Win1 open 合成行3 type3;
// 合成样本配置, 真实表 check 注入)。
const buildTimingSkinData = (page) => {
  if (page == null || page === -1)
    return activityTimingSkinData({});
  const ev = (d, event, params = {}) =>
    activityTimingSkinData({
      skin: d.skinName, event, prev: d, params });
  if (page === 1 || page === "1") {
    const d = activityTimingSkinData({
      skin: "ActivityTimingSkin2",
      event: "initUI" });
    return ev(d, "open", { popID: 2 });
  }
  const d = activityTimingSkinData(
    { event: "initUI" });
  return ev(d, "open", {
    popID: (page === 2 || page === "2") ? 3 : 1 });
};
// magicbossinfo 三皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=Skin2 View
// open+Boss+归属, 1=Skin3 View2 open+
// 归属, 2=Skin1 open 缺部件抛错+Boss;
// 合成样本, 真实 Monster 表 check 注入)。
const buildMagicBossInfoSkinData = (page) => {
  if (page == null || page === -1)
    return magicBossInfoSkinData({
      skin: "MagicBossInfoShowSkin" });
  const ev = (d, event, params = {}) =>
    magicBossInfoSkinData({
      skin: d.skinName, event, prev: d, params });
  const bossEnt = [{ recog: 101,
    charName: "合成教主", actorId: 9001,
    hp: 123456, maxHp: 200000,
    monsterAscriptionId: 55 }];
  if (page === 1 || page === "1") {
    let d = magicBossInfoSkinData({
      skin: "MagicBossInfoShowSkin3",
      event: "initUI" });
    d = ev(d, "open", { entities: bossEnt });
    return ev(d, "updatePlayerData");
  }
  if (page === 2 || page === "2") {
    let d = magicBossInfoSkinData({
      skin: "MagicBossInfoShowSkin",
      event: "initUI" });
    d = ev(d, "open");
    return ev(d, "updateBossInfo",
      { entities: bossEnt });
  }
  let d = magicBossInfoSkinData(
    { event: "initUI" });
  d = ev(d, "open");
  d = ev(d, "updateBossInfo", { entities: bossEnt });
  return ev(d, "updatePlayerData");
};
// shopbatchbuy 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=批量窗 open
// 合成行11+add10, 1=页签 down 态,
// 2=批量窗行缺失抛错; 合成样本,
// 真实 ShopConfig 表 check 注入)。
const buildShopBatchBuySkinData = (page) => {
  if (page === 1 || page === "1")
    return shopBatchBuySkinData({
      skin: "ShopTarBtnItemSkin",
      event: "state",
      params: { selected: true } });
  const ev = (d, event, params = {}) =>
    shopBatchBuySkinData({
      skin: d.skinName, event, prev: d, params });
  let d = shopBatchBuySkinData({ event: "initUI" });
  if (page === 2 || page === "2")
    return ev(d, "open",
      { args: [77, 1, 1, -1] });
  d = ev(d, "open", { args: [11, 1, 1, -1] });
  return ev(d, "onClick", { which: "btnAddadd" });
};
// dimensionboss 三皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=主窗 open
// 活动时段内+活怪, 1=人数牌 open,
// 2=主窗表空抛错; 合成样本, 真实
// BossConfig 表 check 注入)。
const buildDimensionBossSkinData = (page) => {
  if (page === 1 || page === "1")
    return dimensionBossSkinData({
      skin: "DimensionBossRoleInfoSkin",
      event: "open",
      params: { entities: {
        a: { isCharRole: true },
        b: { isCharRole: false },
        c: { isCharRole: true } } } });
  if (page === 2 || page === "2")
    return dimensionBossSkinData({
      event: "open",
      params: { cfgList: [],
        serverSecOfDay: 38000 } });
  return dimensionBossSkinData({
    event: "open",
    params: { serverSecOfDay: 38000,
      bossInfo: { bossVo: {
        hpMaxCount: 999, hpCurrent: 500,
        refreshTime: 0 } } } });
};
// activitywelfare 三皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=主窗 open
// 无参签到组, 1=主窗直开月卡10007
// 赋值后关窗, 2=主窗摇钱树配置缺失
// 抛错; 合成样本, 真实表 check 注入)。
const buildActivityWelfareSkinData = (page) => {
  const serverTimeMs =
    new Date(2027, 0, 15).getTime();
  if (page === 1 || page === "1")
    return activityWelfareSkinData({
      event: "open",
      params: { serverTimeMs, args: [10007] } });
  if (page === 2 || page === "2")
    return activityWelfareSkinData({
      event: "open",
      params: { serverTimeMs, moneytree: null } });
  return activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs,
      actInfo: { redDot: 2,
        info: { signStates: 5, awardStates: 4,
          signdays: 5 } } } });
};
// onlinerewardstips 一皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=Manager
// updateInfo >=恰达标开窗, 1=open
// 后 tap okButton 开福利窗关本窗,
// 2=updateInfo 配置缺失抛错; 合成
// 样本, 真实 reward 时长 check 注入)。
const buildOnlineRewardsTipsSkinData = (page) => {
  const reward = { 1: { time: 1800 },
    2: { time: 2700 }, 3: { time: 3600 } };
  if (page === 1 || page === "1")
    return onlineRewardsTipsSkinData({
      event: "tap",
      prev: onlineRewardsTipsSkinData({
        event: "open",
        prev: onlineRewardsTipsSkinData({
          event: "managerInit",
          params: { actId: 10408 } }) }),
      params: { target: "okButton" } });
  if (page === 2 || page === "2")
    return onlineRewardsTipsSkinData({
      event: "managerUpdateInfo",
      params: { welfareRow: true,
        reward: null,
        actInfo: { info: { index: 1,
          time: 1700 } } } });
  return onlineRewardsTipsSkinData({
    event: "open",
    prev: onlineRewardsTipsSkinData({
      event: "managerUpdateInfo",
      params: { welfareRow: true, reward,
        timerSec: 100,
        actInfo: { info: { index: 1,
          time: 1700 } } } }) });
};
// vipprivilege 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=open 6
// 橙星, 1=open 7 橙月, 2=open 8
// 非6/7 什么都不赋默认残留; 合成
// StdItems, 真实表 check 注入)。
const buildVipPrivilegeSkinData = (page) => {
  const level = page === 1 || page === "1" ? 7
    : page === 2 || page === "2" ? 8 : 6;
  return vipPrivilegeSkinData({
    event: "open",
    prev: vipPrivilegeSkinData({
      event: "initUI" }),
    params: { level } });
};
// roleexchange 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=open+setData
// 三行混合红绿, 1=经验/物品不足
// useTimes0, 2=StdItems 缺行首项抛错;
// 合成表, 真实表 check 注入)。
const buildRoleExchangeSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  const open = roleExchangeSkinData({
    event: "open" });
  if (p === 1)
    return roleExchangeSkinData({
      event: "setData", prev: open,
      params: { exp: 0, recycleIntegral: 99,
        itemCounts: {},
        entries: ROLE_EXCHANGE_SAMPLE_ENTRIES
          .map((e) => ({ ...e, useTimes: 0 })) } });
  if (p === 2)
    return roleExchangeSkinData({
      event: "setData", prev: open,
      params: { exp: 300000,
        recycleIntegral: 99, stdItems: {} } });
  return roleExchangeSkinData({
    event: "setData", prev: open,
    params: { exp: 300000, recycleIntegral: 10,
      itemCounts: { 259: 3 } } });
};
// roleequip 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=StateSkin
// 状态16行, 1=RoleAttrItemSkin 活宿主
// 属性行, 2=同皮死宿主加冒号; 合成值,
// 真实 HumanAttrConfig check 注入)。
const buildRoleEquipSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 1 || p === 2)
    return roleEquipSkinData({
      skin: "RoleAttrItemSkin",
      host: p === 2
        ? "app.OtherPlayerAttrtemView" : undefined,
      event: "dataChanged", params: {} });
  return roleEquipSkinData({
    event: "childrenCreated" });
};
// newring 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=NewRingView
// 主宿主神戒面板, 1=OtherNewPlayerRingView
// 他宿主同皮, 2=NewRingTabItenSkin 页签;
// 合成配置, 真实三表 check 注入)。
const buildNewRingSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  const params = { playerJob: 1,
    strengthenDic: { Special: [{ pos: 1, lv: 1 }],
      RingJob: [] },
    stdItems: { 421: { icon: 13123 } },
    balanceFor: () => 9, redDotCost: true };
  if (p === 2)
    return newRingSkinData({
      skin: "NewRingTabItenSkin",
      event: "dataChanged", params });
  return newRingSkinData({
    host: p === 1
      ? "app.OtherNewPlayerRingView" : undefined,
    event: "childrenCreated", params });
};
// halidom 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=RoleWeaponSoulView
// 主宿主兵魂总览, 1=OtherRoleWeaponSoulView
// 他宿主同皮, 2=WeaponSoulItemViewSkin 单件;
// 合成四件数据, 真实配置 check 注入)。
const buildHalidomSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 2)
    return halidomSkinData({
      skin: "WeaponSoulItemViewSkin",
      event: "setData",
      params: { weaponID: 1, type: 1 } });
  return halidomSkinData({
    host: p === 1
      ? "app.OtherRoleWeaponSoulView" : undefined,
    event: "childrenCreated",
    params: { weaponRed: 1 } });
};
// ringicon 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=选中 pos1,
// 1=未选中 pos2, 2=RingIconItemSkin2
// 未接线单件; 合成页签项, 真实配置
// check 注入)。
const buildRingIconSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 2)
    return ringIconSkinData({
      skin: "RingIconItemSkin2",
      event: "setData",
      params: { source: "icon_ring_1" },
      prev: ringIconSkinData({
        skin: "RingIconItemSkin2",
        event: "childrenCreated" }) });
  return ringIconSkinData({
    event: "dataChanged",
    params: { data: p === 1
      ? RING_ICON_SAMPLE_DATA.unselected
      : RING_ICON_SAMPLE_DATA.selected } });
};
// opentreasure 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=View 抽奖面板
// 合成活动, 1=Win 父窗, 2=Win3 state2
// 父窗; 真实配置 check 注入)。
const buildOpenTreasureSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 1 || p === 2)
    return openServerTreasureSkinData({
      skin: "OpenServerTreasureWinSkin",
      host: p === 2
        ? "app.OpenServerTreasureWin3" : undefined,
      event: "open",
      params: { arg: { type: 0, id: [10025] },
        activityInfos: { 10025: {} } } });
  const now = 1700000000000;
  return openServerTreasureSkinData({
    event: "open",
    params: { type: 0, actId: 10025,
      sectionOpenDay: 1, serverTimeMs: now,
      activityInfo: { endTime: now / 1000 + 90061,
        info: { extractCount: 7 } } } });
};
// opensports 三皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=View 竞技面板
// 合成活动, 1=Win 父窗, 2=Item 达标行;
// 真实配置 check 注入)。
const buildOpenSportsSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 1)
    return openServerSportsSkinData({
      skin: "OpenServerSportsWinSkin",
      event: "open",
      params: { arg: [91002],
        activityInfos: {
          91001: { endTime: 1700003600, info: [] },
          91002: { endTime: 1700090061,
            info: [] } } } });
  if (p === 2)
    return openServerSportsSkinData({
      skin: "OpenServerSportsItemSkin",
      event: "dataChanged",
      params: { data: { activityID: 91002,
        levelIndex: 1, reveiveState: 1,
        bgIdx: 0, curValue: 600 } } });
  return openServerSportsSkinData({
    event: "updateView",
    params: { actId: 91002,
      serverTimeMs: 1700000000000 } });
};
// opengift 三皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=View 礼包面板
// 合成活动, 1=Win 父窗, 2=Item 礼包项;
// 真实配置 check 注入)。
const buildOpenGiftSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 1)
    return openServerGiftSkinData({
      skin: "OpenServerGiftWinSkin",
      event: "open",
      params: { activityInfos: {
        92001: { endTime: 1700090061, info: [] },
        92002: { endTime: 1700003600,
          info: [] } } } });
  if (p === 2)
    return openServerGiftSkinData({
      skin: "OpenServerGiftItemSkin",
      event: "dataChanged",
      params: { data: { giftId: 2, state: 2,
        actID: 92001, isVis: true } } });
  return openServerGiftSkinData({
    event: "open",
    params: { arg: [92001],
      serverTimeMs: 1700000000000 } });
};
// invest 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=View 未购
// 合成活动, 1=View 已购, 2=Item 天数项;
// 真实配置 check 注入)。
const buildInvestSkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 2)
    return investmentSkinData({
      skin: "InvestmentItemSkin",
      event: "dataChanged",
      params: { activityInfo: {
          endTime: 1700090061,
          info: { IsBuy: 1, LoginDay: 2,
            DayInfo: 2 } },
        data: { index: 2, isReceive: 0,
          actID: 92006 } } });
  return investmentSkinData({
    event: "open",
    params: { arg: [92006],
      serverTimeMs: 1700000000000,
      ...(p === 1 ? { activityInfo: {
        endTime: 1700090061,
        info: { IsBuy: 1, LoginDay: 2,
          DayInfo: 2 } } } : {}) } });
};
// sevenday 两皮肤覆盖层数据:
// ?skinpage=0/1/2 样本 (0=View 第2天可领
// 合成活动, 1=View 全领, 2=Item 天数格;
// 真实配置 check 注入)。
const buildSevenDaySkinData = (page) => {
  const p = page === 1 || page === "1" ? 1
    : page === 2 || page === "2" ? 2 : 0;
  if (p === 2)
    return sevenDayLoginSkinData({
      skin: "SevenDayItemViewSkin",
      event: "dataChanged",
      params: { data: { receiveState: 0,
        redInfo: 1 } } });
  return sevenDayLoginSkinData({
    event: "open",
    params: { arg: [92004],
      serverTimeMs: 1700000000000,
      ...(p === 1 ? { activityInfo: {
        endTime: 1700090061, redDot: 0,
        info: { dayInfo: 0xfe,
          loginDay: 7 } } } : {}) } });
};
// bagmisc 四皮肤覆盖层数据:
// ?skinpage=0-4 样本 (0=批量使用
// 金条, 1=金币转换, 2=物品拆分,
// 3=单件回收, 4=提现; 真实配置
// check 注入, 提现外部支付只透出)。
const buildBagMiscSkinData = (page) => {
  const p = ["1","2","3","4"].includes(
    String(page)) ? Number(page) : 0;
  if (p === 1)
    return bagMiscSkinData({
      skin: "BagGoldChangeSkin", event: "open",
      params: { arg: [1, { x: 0, y: 0 },
        { width: 582, height: 570 }, 777] } });
  if (p === 2)
    return bagMiscSkinData({
      skin: "BagItemSplitSkin", event: "open",
      params: { arg: [{ wItemId: 40,
        btCount: 21, series: {} }] } });
  if (p === 3) {
    const init = bagMiscSkinData({
      skin: "BagRecycleSkin", event: "initUI" });
    return bagMiscSkinData({
      skin: "BagRecycleSkin",
      event: "updateItem",
      params: { arg: { wItemId: 1,
        btCount: 3, series: {} } },
      prev: init });
  }
  if (p === 4)
    return bagMiscSkinData({
      skin: "BagGoldChangeSkin", event: "open",
      params: { arg: [3],
        withdraw: { ratio: 100, type: 1 } } });
  return bagMiscSkinData({ event: "open",
    params: { arg: [249,
      { btCount: 20, series: {} }] } });
};
// friendmisc 九皮肤覆盖层数据:
// ?skinpage=0-8 样本 (0=添加好友窗,
// 1=死黑名单项, 2=颜色钮, 3=颜色菜单,
// 4=菜单钮, 5=功能菜单 Common 宿主,
// 6=表头, 7=QQ 项本体, 8=好友页;
// 真实 Scenes check 注入, 蓝钻只登记)。
const buildFriendMiscSkinData = (page) => {
  const p = ["1","2","3","4","5","6","7","8"]
    .includes(String(page)) ? Number(page) : 0;
  if (p === 1)
    return friendMiscSkinData({
      skin: "FriendBlackListItemSkin",
      event: "dataChanged" });
  if (p === 2)
    return friendMiscSkinData({
      skin: "FriendColorBtnSkin",
      event: "dataChanged",
      params: { arg: "szys_3" } });
  if (p === 3) {
    const init = friendMiscSkinData({
      skin: "FriendColorMenuViewSkin",
      event: "initUI" });
    return friendMiscSkinData({
      skin: "FriendColorMenuViewSkin",
      event: "open",
      params: { arg: [{ x: 100, y: 500 }] },
      prev: init });
  }
  if (p === 4)
    return friendMiscSkinData({
      skin: "FriendFunMenuBtnSkin",
      event: "dataChanged",
      params: { arg: { txt: "私聊",
        name: "chatBtn" } } });
  if (p === 5) {
    const init = friendMiscSkinData({
      skin: "FriendFunMenuViewSkin",
      host: "app.CommonFunMenuView",
      event: "initUI" });
    return friendMiscSkinData({
      skin: "FriendFunMenuViewSkin",
      host: "app.CommonFunMenuView",
      event: "open",
      params: { arg: [{ x: 100, y: 700 },
        { roleId: 101, nickName: "合成好友甲" }],
        isFriend: true },
      prev: init });
  }
  if (p === 6) {
    const txt = friendMiscSkinData({
      skin: "FriendHederSkin",
      event: "setHeadTxt" });
    return friendMiscSkinData({
      skin: "FriendHederSkin",
      event: "setHead",
      params: { arg: [0] }, prev: txt });
  }
  if (p === 7)
    return friendMiscSkinData({
      skin: "FriendQQItemSkin",
      event: "dataChanged",
      params: { itemIndex: 1 } });
  if (p === 8) {
    const init = friendMiscSkinData({
      skin: "FriendViewPageSkin",
      event: "init" });
    return friendMiscSkinData({
      skin: "FriendViewPageSkin",
      event: "updateData",
      params: { arg: [0] }, prev: init });
  }
  return friendMiscSkinData({ event: "open",
    params: { arg: [1] } });
};
// activitywar 八皮肤覆盖层数据:
// ?skinpage=0-7 样本 (0=战令主窗页0,
// 1=任务页签钮, 2=奖励等级项, 3=任务项,
// 4=黄金凭证窗, 5=买等级窗, 6=至尊死窗,
// 7=商店死皮肤项; 真实配置 check 注入)。
const buildActivityWarSkinData = (page) => {
  const p = ["1","2","3","4","5","6","7"]
    .includes(String(page)) ? Number(page) : 0;
  const S = ACTIVITY_WAR_SAMPLE_DATA;
  const base = { warActId: S.actId,
    actInfo: S.actInfo, configRows: S.configRows,
    setConf: S.setConf, tabList: S.tabList,
    taskRows: S.taskRows,
    serverTimeSec: S.serverTimeSec,
    warCurrency: S.warCurrency };
  if (p === 1)
    return activityWarSkinData({
      skin: "ActivityWarButtonSkin",
      event: "dataChanged",
      params: { data: S.tabList[0] } });
  if (p === 2)
    return activityWarSkinData({
      skin: "ActivityWarItemViewSkin",
      event: "dataChanged",
      params: { data: { data: S.configRows[2],
        state: 2, state1: 2, goldState: 1 } } });
  if (p === 3)
    return activityWarSkinData({
      skin: "ActivityWarTaskItemViewSkin",
      event: "dataChanged",
      params: { data: { data: S.taskRows[0],
        rate: 1, state: 1 } } });
  if (p === 4) {
    const init = activityWarSkinData({
      skin: "ActivityWarGiftAdvViewSkin",
      event: "initUI", params: base });
    const open = activityWarSkinData({
      skin: "ActivityWarGiftAdvViewSkin",
      event: "open", params: base, prev: init });
    return activityWarSkinData({
      skin: "ActivityWarGiftAdvViewSkin",
      event: "initData", params: base, prev: open });
  }
  if (p === 5) {
    const init = activityWarSkinData({
      skin: "ActivityWarGiftAdvGoodsViewSkin",
      event: "initUI", params: base });
    const open = activityWarSkinData({
      skin: "ActivityWarGiftAdvGoodsViewSkin",
      event: "open", params: base, prev: init });
    return activityWarSkinData({
      skin: "ActivityWarGiftAdvGoodsViewSkin",
      event: "initData", params: base, prev: open });
  }
  if (p === 6) {
    const init = activityWarSkinData({
      skin: "ActivityWarGiftGoodsViewSkin",
      event: "initUI", params: base });
    return activityWarSkinData({
      skin: "ActivityWarGiftGoodsViewSkin",
      event: "open", params: base, prev: init });
  }
  if (p === 7)
    return activityWarSkinData({
      skin: "WarShopItemViewSkin",
      event: "dataChanged", params: {} });
  return activityWarSkinData({ event: "open",
    params: { ...base, arg: [0] } });
};
// wordformula 四皮肤覆盖层数据:
// ?skinpage=0-3 样本 (0=字诀面板,
// 1=字诀格, 2=升阶窗, 3=悬停提示;
// 真实配置 check 注入)。
const buildWordFormulaSkinData = (page) => {
  const p = ["1", "2", "3"]
    .includes(String(page)) ? Number(page) : 0;
  if (p === 1)
    return wordFormulaSkinData({
      skin: "WordFormulaItemViewSkin",
      event: "setData",
      params: { pos: 1, roleType: 1 } });
  if (p === 2) {
    const init = wordFormulaSkinData({
      skin: "WordFormulaLevelUpWinSkin",
      event: "initUI", params: {} });
    return wordFormulaSkinData({
      skin: "WordFormulaLevelUpWinSkin",
      event: "open", params: {}, prev: init });
  }
  if (p === 3)
    return wordFormulaSkinData({
      skin: "WordFormulaShowInfoViewSkin",
      event: "updateStr",
      params: { pos: 1, level: 1 } });
  const init = wordFormulaSkinData({
    event: "initUI", params: { roleType: 1 } });
  return wordFormulaSkinData({
    event: "initMyRoleView", params: {},
    prev: init });
};
// fourimages 七皮肤覆盖层数据:
// ?skinpage=0-6 样本 (0=四象面板,
// 1=四象格, 2=升阶窗, 3=悬停提示,
// 4=星格, 5=Level 死皮肤,
// 6=InfoLevel 死皮肤; 真实配置
// check 注入)。
const buildFourImagesSkinData = (page) => {
  const p = ["1", "2", "3", "4", "5", "6"]
    .includes(String(page)) ? Number(page) : 0;
  if (p === 1) {
    const u = fourImagesSkinData({
      skin: "FourImagesItemViewSkin",
      event: "updateData", params: { pos: 1 } });
    return fourImagesSkinData({
      skin: "FourImagesItemViewSkin",
      event: "setData",
      params: { pos: 1, other: 0 }, prev: u });
  }
  if (p === 2) {
    const init = fourImagesSkinData({
      skin: "FourImageLevelUpWinSkin",
      event: "initUI", params: {} });
    return fourImagesSkinData({
      skin: "FourImageLevelUpWinSkin",
      event: "open", params: {}, prev: init });
  }
  if (p === 3)
    return fourImagesSkinData({
      skin: "FourImagesShowInfoViewSkin",
      event: "updateStr",
      params: { pos: 1, type: 0 } });
  if (p === 4)
    return fourImagesSkinData({
      skin: "FourImagesStarViewSkin",
      event: "setData", params: { value: 1 } });
  if (p === 5)
    return fourImagesSkinData({
      skin: "FourImagesLevelViewSkin",
      event: "init", params: {} });
  if (p === 6)
    return fourImagesSkinData({
      skin: "FourImagesInfoLevelViewSkin",
      event: "init", params: {} });
  return fourImagesSkinData({
    event: "init", params: {} });
};
// fubenrank 五皮肤覆盖层数据:
// ?skinpage=0-4 样本 (0=父窗 actId38,
// 1=排行页四行, 2=奖励页 rankAward 行,
// 3=排行行第1名, 4=奖励行; 真实配置
// check 注入)。
const buildFubenRankSkinData = (page) => {
  const p = ["1","2","3","4"].includes(
    String(page)) ? Number(page) : 0;
  const rows = [
    { rank: 1, name: "合成甲", level: 1000,
      playerId: 11 },
    { rank: 2, name: "合成乙", level: 900,
      playerId: 12 },
    { rank: 3, name: "合成丙", level: 800,
      playerId: 13 },
    { rank: 4, name: "合成丁", level: 700,
      playerId: 14 }];
  if (p === 1) {
    const open = fubenRankSkinData({
      skin: "FubenRankPagSkin", event: "open",
      params: { arg: [38],
        currentActConf: { ActivityType: 26 } } });
    return fubenRankSkinData({
      skin: "FubenRankPagSkin",
      event: "setRankListData",
      params: { arg: [1008, { list: rows }] },
      prev: open });
  }
  if (p === 2)
    return fubenRankSkinData({
      skin: "FubenScoreSkin", event: "open",
      params: { arg: [[
        { rank: "1", value: 1, awards: [
          { id: 261, type: 0, count: 1 }] },
        { rank: "2", value: 2, awards: [
          { id: 421, type: 0, count: 2 }] },
        { rank: "参与奖", awards: [
          { id: 1239, type: 0, count: 1 }] }],
        "排名", "奖励"] } });
  if (p === 3)
    return fubenRankSkinData({
      skin: "FubenRankItemSkin",
      event: "dataChanged",
      params: { data: rows[0], itemIndex: 0 } });
  if (p === 4)
    return fubenRankSkinData({
      skin: "FubenScoreItemSkin",
      event: "dataChanged",
      params: { itemIndex: 0, data: {
        rank: "1", value: 1, awards: [
          { id: 261, type: 0, count: 1 }] } } });
  return fubenRankSkinData({ event: "open",
    params: { arg: [700, 4, 3, 38] } });
};
const checkSkinRebuild = (now) => {
  if (!skinInfo.enabled || skinLive.sample
      || !skinLive.rebuild || now - skinLive.lastCheck < 500) return;
  skinLive.lastCheck = now;
  if (skinKind === "achievement" || skinKind === "achievedetail"
      || skinKind === "mail" || skinKind === "friend"
      || skinKind === "team" || skinKind === "guild"
      || skinKind === "bag" || skinKind === "warehouse"
      || skinKind === "shop" || skinKind === "role"
      || skinKind === "title"
      || skinKind === "strengthen"
      || skinKind === "fashion"
      || skinKind === "bless"
      || skinKind === "circle"
      || skinKind === "meridian"
      || skinKind === "skill"
      || skinKind === "ghost"
      || skinKind === "soldiersoul"
      || skinKind === "task"
      || skinKind === "setting"
      || skinKind === "chat"
      || skinKind === "boss"
      || skinKind === "privatedeals"
      || skinKind === "rolepet"
      || skinKind === "rule"
      || skinKind === "tradeline"
      || skinKind === "fuben"
      || skinKind === "activitycopies"
      || skinKind === "worship"
      || skinKind === "rank"
      || skinKind === "flyshoes"
      || skinKind === "vip"
      || skinKind === "cumulativeonline"
      || skinKind === "donationrank"
      || skinKind === "firstcharge"
      || skinKind === "secondcharge"
      || skinKind === "onlinerewards"
      || skinKind === "secretland"
      || skinKind === "autorevive"
      || skinKind === "mapmax"
      || skinKind === "mapmini"
      || skinKind === "call"
      || skinKind === "violent"
      || skinKind === "bossbox"
      || skinKind === "washredname"
      || skinKind === "shabakrewards"
      || skinKind === "npc"
      || skinKind === "recharge"
      || skinKind === "rechargerequest"
      || skinKind === "forge"
      || skinKind === "forgerecord"
      || skinKind === "forgerecycle"
      || skinKind === "forgerefining"
      || skinKind === "forgeupstar"
      || skinKind === "forgesynthesis"
      || skinKind === "forgewin"
      || skinKind === "baptismwin"
      || skinKind === "recyclewin"
      || skinKind === "tipsskilldesc"
      || skinKind === "tipsmoney"
      || skinKind === "tipsbuff"
      || skinKind === "tipsdrop"
      || skinKind === "tipslookrewards"
      || skinKind === "tipssoldiersoul"
      || skinKind === "tipsactor"
      || skinKind === "tipsbossrefresh"
      || skinKind === "tipsuseitem"
      || skinKind === "tipsuseitem2"
      || skinKind === "tipsgoodequip"
      || skinKind === "tipsequipfashion"
      || skinKind
        === "tipsinsuffresources"
      || skinKind
        === "tipsequipcontrast"
      || skinKind
        === "tipsstarlevel"
      || skinKind
        === "tipsattritem"
      || skinKind
        === "tipsequip"
      || skinKind
        === "getprops"
      || skinKind
        === "gaimitem"
      || skinKind
        === "giftselect"
      || skinKind
        === "giftshow"
      || skinKind
        === "commondialog"
      || skinKind
        === "commontarbtn"
      || skinKind
        === "circletips"
      || skinKind
        === "commonview"
      || skinKind
        === "versionupdate"
      || skinKind
        === "activitycommon"
      || skinKind
        === "itemcell"
      || skinKind
        === "barreddot"
      || skinKind
        === "btn"
      || skinKind
        === "mainbtn"
      || skinKind
        === "miscbtn"
      || skinKind
        === "viewframe"
      || skinKind
        === "commoncontrol"
      || skinKind
        === "rootskin"
      || skinKind
        === "euidefault"
      || skinKind
        === "createrole"
      || skinKind
        === "inspire"
      || skinKind
        === "changepowerful"
      || skinKind
        === "gonggao"
      || skinKind
        === "mainserverinfo"
      || skinKind
        === "caution"
      || skinKind
        === "guanzhi"
      || skinKind
        === "zhuanzhi"
      || skinKind
        === "shacheng"
      || skinKind
        === "ghostauto"
      || skinKind
        === "setupdropdown"
      || skinKind
        === "teammainadd"
      || skinKind
        === "crystalidentify"
      || skinKind
        === "growway"
      || skinKind
        === "timing"
      || skinKind
        === "magicbossinfo"
      || skinKind
        === "shopbatchbuy"
      || skinKind
        === "dimensionboss"
      || skinKind
        === "activitywelfare"
      || skinKind
        === "onlinerewardstips"
      || skinKind
        === "vipprivilege"
      || skinKind
        === "roleexchange"
      || skinKind
        === "roleequip"
      || skinKind
        === "newring"
      || skinKind
        === "halidom"
      || skinKind
        === "ringicon"
      || skinKind
        === "opentreasure"
      || skinKind
        === "opensports"
      || skinKind
        === "opengift"
      || skinKind
        === "invest"
      || skinKind
        === "sevenday"
      || skinKind
        === "fubenrank"
      || skinKind
        === "bagmisc"
      || skinKind
        === "friendmisc"
      || skinKind
        === "activitywar"
      || skinKind
        === "wordformula"
      || skinKind
        === "fourimages"
      ) {
    const data = skinKind === "achievement"
      ? buildAchievementSkinData()
      : skinKind === "mail" ? buildMailSkinData()
      : skinKind === "friend" ? buildFriendSkinData()
      : skinKind === "team" ? buildTeamSkinData()
      : skinKind === "guild" ? buildGuildSkinData()
      : skinKind === "bag" ? buildBagSkinData()
      : skinKind === "warehouse" ? buildWarehouseSkinData()
      : skinKind === "shop" ? buildShopSkinData()
      : skinKind === "role" ? buildRoleSkinData()
      : skinKind === "title" ? buildTitleSkinData()
      : skinKind === "strengthen"
        ? buildStrengthenSkinData()
      : skinKind === "fashion"
        ? buildFashionSkinData()
      : skinKind === "bless"
        ? buildBlessSkinData()
      : skinKind === "circle"
        ? buildCircleSkinData()
      : skinKind === "meridian"
        ? buildMeridianSkinData()
      : skinKind === "skill"
        ? buildSkillSkinData()
      : skinKind === "ghost"
        ? buildGhostSkinData()
      : skinKind === "soldiersoul"
        ? buildSoldierSoulSkinData()
      : skinKind === "task"
        ? buildTaskSkinData()
      : skinKind === "setting"
        ? buildSettingSkinData()
      : skinKind === "chat"
        ? buildChatSkinData()
      : skinKind === "boss"
        ? buildBossSkinData()
      : skinKind === "privatedeals"
        ? buildPrivateDealsSkinData()
      : skinKind === "rolepet"
        ? buildRolePetSkinData()
      : skinKind === "rule"
        ? buildRuleSkinData()
      : skinKind === "tradeline"
        ? buildTradeLineSkinData()
      : skinKind === "fuben"
        ? buildFubenSkinData()
      : skinKind === "activitycopies"
        ? buildActivityCopiesSkinData()
      : skinKind === "worship"
        ? buildWorshipSkinData()
      : skinKind === "rank"
        ? buildRankSkinData()
      : skinKind === "flyshoes"
        ? buildFlyShoesSkinData()
      : skinKind === "vip"
        ? buildVipSkinData()
      : skinKind === "cumulativeonline"
        ? buildCumulativeOnlineSkinData()
      : skinKind === "donationrank"
        ? buildDonationRankSkinData()
      : skinKind === "firstcharge"
        ? buildFirstChargeSkinData()
      : skinKind === "secondcharge"
        ? buildSecondChargeSkinData()
      : skinKind === "onlinerewards"
        ? buildOnlineRewardsSkinData()
      : skinKind === "secretland"
        ? buildSecretLandSkinData()
      : skinKind === "autorevive"
        ? buildAutoReviveSkinData()
      : skinKind === "mapmax"
        ? buildMapMaxSkinData()
      : skinKind === "mapmini"
        ? buildMapMiniSkinData()
      : skinKind === "call"
        ? buildCallSkinData()
      : skinKind === "violent"
        ? buildViolentSkinData()
      : skinKind === "bossbox"
        ? buildBossBoxSkinData()
      : skinKind === "washredname"
        ? buildWashRedNameSkinData()
      : skinKind === "shabakrewards"
        ? buildShabakRewardsSkinData()
      : skinKind === "npc"
        ? buildNpcSkinData()
      : skinKind === "recharge"
        ? buildRechargeSkinData()
      : skinKind === "forge"
        ? buildForgeSkinData()
      : skinKind === "forgerecord"
        ? buildForgeRecordSkinData()
      : skinKind === "forgerecycle"
        ? buildForgeRecycleSkinData()
      : skinKind === "forgerefining"
        ? buildForgeRefiningSkinData()
      : skinKind === "forgeupstar"
        ? buildForgeUpStarSkinData()
      : skinKind === "forgesynthesis"
        ? buildForgeSynthesisSkinData()
      : skinKind === "forgewin"
        ? buildForgeWinSkinData()
      : skinKind === "baptismwin"
        ? buildBaptismWinSkinData()
      : skinKind === "recyclewin"
        ? buildRecycleWinSkinData()
      : skinKind === "tipsskilldesc"
        ? buildTipsSkillDescSkinData()
      : skinKind === "tipsmoney"
        ? buildTipsMoneySkinData()
      : skinKind === "tipsbuff"
        ? buildTipsBuffSkinData()
      : skinKind === "tipsdrop"
        ? buildTipsDropSkinData()
      : skinKind === "tipslookrewards"
        ? buildTipsLookRewardsSkinData()
      : skinKind === "tipssoldiersoul"
        ? buildTipsSoldierSoulSkinData()
      : skinKind === "tipsactor"
        ? buildTipsActorSkinData()
      : skinKind === "tipsbossrefresh"
        ? buildTipsBossRefreshSkinData()
      : skinKind === "tipsuseitem"
        ? buildTipsUseItemSkinData()
      : skinKind === "tipsuseitem2"
        ? buildTipsUseItem2SkinData()
      : skinKind === "tipsgoodequip"
        ? buildTipsGoodEquipSkinData()
      : skinKind === "tipsequipfashion"
        ? buildTipsEquipFashionSkinData()
      : skinKind === "tipsinsuffresources"
        ? buildTipsInsuffResourcesSkinData()
      : skinKind === "tipsequipcontrast"
        ? buildTipsEquipContrastSkinData()
      : skinKind === "tipsstarlevel"
        ? buildTipsStarLevelSkinData()
      : skinKind === "tipsattritem"
        ? buildTipsAttrItemSkinData()
      : skinKind === "tipsequip"
        ? buildTipsEquipSkinData()
      : skinKind === "getprops"
        ? buildGetPropsSkinData()
      : skinKind === "gaimitem"
        ? buildGaimItemSkinData()
      : skinKind === "giftselect"
        ? buildGiftSelectSkinData(
            params.get("skinpage"))
      : skinKind === "giftshow"
        ? buildGiftShowSkinData(
            params.get("skinpage"))
      : skinKind === "commondialog"
        ? buildCommonDialogSkinData(
            params.get("skinpage"))
      : skinKind === "commontarbtn"
        ? buildCommonTarBtnSkinData(
            params.get("skinpage"))
      : skinKind === "circletips"
        ? buildCircleTipsSkinData(
            params.get("skinpage"))
      : skinKind === "commonview"
        ? buildCommonViewSkinData(
            params.get("skinpage"))
      : skinKind === "versionupdate"
        ? buildVersionUpdateSkinData(
            params.get("skinpage"))
      : skinKind === "activitycommon"
        ? buildActivityCommonSkinData(
            params.get("skinpage"))
      : skinKind === "itemcell"
        ? buildItemCellSkinData(
            params.get("skinpage"))
      : skinKind === "barreddot"
        ? buildBarRedDotSkinData(
            params.get("skinpage"))
      : skinKind === "btn"
        ? buildBtnSkinData(
            params.get("skinpage"))
      : skinKind === "mainbtn"
        ? buildMainBtnSkinData(
            params.get("skinpage"))
      : skinKind === "miscbtn"
        ? buildMiscBtnSkinData(
            params.get("skinpage"))
      : skinKind === "viewframe"
        ? buildViewFrameSkinData(
            params.get("skinpage"))
      : skinKind === "commoncontrol"
        ? buildCommonControlSkinData(
            params.get("skinpage"))
      : skinKind === "rootskin"
        ? buildRootSkinData(
            params.get("skinpage"))
      : skinKind === "euidefault"
        ? buildEuiDefaultSkinData(
            params.get("skinpage"))
      : skinKind === "createrole"
        ? buildCreateRoleSkinData(
            params.get("skinpage"))
      : skinKind === "inspire"
        ? buildInspireSkinData(
            params.get("skinpage"))
      : skinKind === "changepowerful"
        ? buildChangePowerfulSkinData(
            params.get("skinpage"))
      : skinKind === "gonggao"
        ? buildGonggaoSkinData(
            params.get("skinpage"))
      : skinKind === "mainserverinfo"
        ? buildMainServerInfoSkinData(
            params.get("skinpage"))
      : skinKind === "caution"
        ? buildCautionSkinData(
            params.get("skinpage"))
      : skinKind === "guanzhi"
        ? buildGuanzhiSkinData(
            params.get("skinpage"))
      : skinKind === "zhuanzhi"
        ? buildZhuanzhiSkinData(
            params.get("skinpage"))
      : skinKind === "shacheng"
        ? buildShachengSkinData(
            params.get("skinpage"))
      : skinKind === "ghostauto"
        ? buildGhostAutoSkinData(
            params.get("skinpage"))
      : skinKind === "setupdropdown"
        ? buildSetupDropdownSkinData(
            params.get("skinpage"))
      : skinKind === "teammainadd"
        ? buildTeamMainAddSkinData(
            params.get("skinpage"))
      : skinKind === "crystalidentify"
        ? buildCrystalIdentifySkinData(
            params.get("skinpage"))
      : skinKind === "growway"
        ? buildGrowWaySkinData(
            params.get("skinpage"))
      : skinKind === "timing"
        ? buildTimingSkinData(
            params.get("skinpage"))
      : skinKind === "magicbossinfo"
        ? buildMagicBossInfoSkinData(
            params.get("skinpage"))
      : skinKind === "shopbatchbuy"
        ? buildShopBatchBuySkinData(
            params.get("skinpage"))
      : skinKind === "dimensionboss"
        ? buildDimensionBossSkinData(
            params.get("skinpage"))
      : skinKind === "activitywelfare"
        ? buildActivityWelfareSkinData(
            params.get("skinpage"))
      : skinKind === "onlinerewardstips"
        ? buildOnlineRewardsTipsSkinData(
            params.get("skinpage"))
      : skinKind === "vipprivilege"
        ? buildVipPrivilegeSkinData(
            params.get("skinpage"))
      : skinKind === "roleexchange"
        ? buildRoleExchangeSkinData(
            params.get("skinpage"))
      : skinKind === "roleequip"
        ? buildRoleEquipSkinData(
            params.get("skinpage"))
      : skinKind === "newring"
        ? buildNewRingSkinData(
            params.get("skinpage"))
      : skinKind === "halidom"
        ? buildHalidomSkinData(
            params.get("skinpage"))
      : skinKind === "ringicon"
        ? buildRingIconSkinData(
            params.get("skinpage"))
      : skinKind === "opentreasure"
        ? buildOpenTreasureSkinData(
            params.get("skinpage"))
      : skinKind === "opensports"
        ? buildOpenSportsSkinData(
            params.get("skinpage"))
      : skinKind === "opengift"
        ? buildOpenGiftSkinData(
            params.get("skinpage"))
      : skinKind === "invest"
        ? buildInvestSkinData(
            params.get("skinpage"))
      : skinKind === "sevenday"
        ? buildSevenDaySkinData(
            params.get("skinpage"))
      : skinKind === "fubenrank"
        ? buildFubenRankSkinData(
            params.get("skinpage"))
      : skinKind === "bagmisc"
        ? buildBagMiscSkinData(
            params.get("skinpage"))
      : skinKind === "friendmisc"
        ? buildFriendMiscSkinData(
            params.get("skinpage"))
      : skinKind === "activitywar"
        ? buildActivityWarSkinData(
            params.get("skinpage"))
      : skinKind === "wordformula"
        ? buildWordFormulaSkinData(
            params.get("skinpage"))
      : skinKind === "fourimages"
        ? buildFourImagesSkinData(
            params.get("skinpage"))
      : skinKind === "rechargerequest"
        ? buildRechargeRequestSkinData()
      : buildAchievementDetailSkinData();
    const sig = `${skinKind === "achievement"
      ? achievementSkinSignature(data)
      : skinKind === "mail" ? mailSkinSignature(data)
      : skinKind === "friend" ? friendSkinSignature(data)
      : skinKind === "team" ? teamSkinSignature(data)
      : skinKind === "guild" ? guildSkinSignature(data)
      : skinKind === "bag" ? bagSkinSignature(data)
      : skinKind === "warehouse"
        ? warehouseSkinSignature(data)
      : skinKind === "shop" ? shopSkinSignature(data)
      : skinKind === "role" ? roleSkinSignature(data)
      : skinKind === "title" ? titleSkinSignature(data)
      : skinKind === "strengthen"
        ? strengthenSkinSignature(data)
      : skinKind === "fashion"
        ? fashionSkinSignature(data)
      : skinKind === "bless"
        ? blessSkinSignature(data)
      : skinKind === "circle"
        ? circleSkinSignature(data)
      : skinKind === "meridian"
        ? meridianSkinSignature(data)
      : skinKind === "skill"
        ? skillSkinSignature(data)
      : skinKind === "ghost"
        ? ghostSkinSignature(data)
      : skinKind === "soldiersoul"
        ? soldierSoulSkinSignature(data)
      : skinKind === "task"
        ? taskSkinSignature(data)
      : skinKind === "setting"
        ? settingSkinSignature(data)
      : skinKind === "chat"
        ? chatSkinSignature(data)
      : skinKind === "boss"
        ? bossSkinSignature(data)
      : skinKind === "privatedeals"
        ? privateDealsSkinSignature(data)
      : skinKind === "rolepet"
        ? rolePetSkinSignature(data)
      : skinKind === "rule"
        ? ruleSkinSignature(data)
      : skinKind === "tradeline"
        ? tradeLineSkinSignature(data)
      : skinKind === "fuben"
        ? fubenSkinSignature(data)
      : skinKind === "activitycopies"
        ? activityCopiesSkinSignature(data)
      : skinKind === "worship"
        ? worshipSkinSignature(data)
      : skinKind === "rank"
        ? rankSkinSignature(data)
      : skinKind === "flyshoes"
        ? flyShoesSkinSignature(data)
      : skinKind === "vip"
        ? vipSkinSignature(data)
      : skinKind === "cumulativeonline"
        ? cumulativeOnlineSkinSignature(data)
      : skinKind === "donationrank"
        ? donationRankSkinSignature(data)
      : skinKind === "firstcharge"
        ? firstChargeSkinSignature(data)
      : skinKind === "secondcharge"
        ? secondChargeSkinSignature(data)
      : skinKind === "onlinerewards"
        ? onlineRewardsSkinSignature(data)
      : skinKind === "secretland"
        ? secretLandSkinSignature(data)
      : skinKind === "autorevive"
        ? autoReviveSkinSignature(data)
      : skinKind === "mapmax"
        ? mapMaxSkinSignature(data)
      : skinKind === "mapmini"
        ? mapMiniSkinSignature(data)
      : skinKind === "call"
        ? callSkinSignature(data)
      : skinKind === "violent"
        ? violentSkinSignature(data)
      : skinKind === "bossbox"
        ? bossBoxSkinSignature(data)
      : skinKind === "washredname"
        ? washRedNameSkinSignature(data)
      : skinKind === "shabakrewards"
        ? shabakRewardsSkinSignature(data)
      : skinKind === "npc"
        ? npcSkinSignature(data)
      : skinKind === "recharge"
        ? rechargeSkinSignature(data)
      : skinKind === "forge"
        ? forgeSkinSignature(data)
      : skinKind === "forgerecord"
        ? forgeRecordSkinSignature(data)
      : skinKind === "forgerecycle"
        ? forgeRecycleSkinSignature(data)
      : skinKind === "forgerefining"
        ? forgeRefiningSkinSignature(data)
      : skinKind === "forgeupstar"
        ? forgeUpStarSkinSignature(data)
      : skinKind === "forgesynthesis"
        ? forgeSynthesisSkinSignature(data)
      : skinKind === "forgewin"
        ? forgeWinSkinSignature(data)
      : skinKind === "baptismwin"
        ? baptismWinSkinSignature(data)
      : skinKind === "recyclewin"
        ? recycleWinSkinSignature(data)
      : skinKind === "tipsskilldesc"
        ? tipsSkillDescSkinSignature(data)
      : skinKind === "tipsmoney"
        ? tipsMoneySkinSignature(data)
      : skinKind === "tipsbuff"
        ? tipsBuffSkinSignature(data)
      : skinKind === "tipsdrop"
        ? tipsDropSkinSignature(data)
      : skinKind === "tipslookrewards"
        ? tipsLookRewardsSkinSignature(data)
      : skinKind === "tipssoldiersoul"
        ? tipsSoldierSoulSkinSignature(data)
      : skinKind === "tipsactor"
        ? tipsActorSkinSignature(data)
      : skinKind === "tipsbossrefresh"
        ? tipsBossRefreshSkinSignature(data)
      : skinKind === "tipsuseitem"
        ? tipsUseItemSkinSignature(data)
      : skinKind === "tipsuseitem2"
        ? tipsUseItem2SkinSignature(data)
      : skinKind === "tipsgoodequip"
        ? tipsGoodEquipSkinSignature(data)
      : skinKind === "tipsequipfashion"
        ? tipsEquipFashionSkinSignature(data)
      : skinKind === "tipsinsuffresources"
        ? tipsInsuffResourcesSkinSignature(data)
      : skinKind === "tipsequipcontrast"
        ? tipsEquipContrastSkinSignature(data)
      : skinKind === "tipsstarlevel"
        ? tipsStarLevelSkinSignature(data)
      : skinKind === "tipsattritem"
        ? tipsAttrItemSkinSignature(data)
      : skinKind === "tipsequip"
        ? tipsEquipSkinSignature(data)
      : skinKind === "getprops"
        ? getPropsSkinSignature(data)
      : skinKind === "gaimitem"
        ? gaimItemSkinSignature(data)
      : skinKind === "giftselect"
        ? giftSelectSkinSignature(data)
      : skinKind === "giftshow"
        ? giftShowSkinSignature(data)
      : skinKind === "commondialog"
        ? commonDialogSkinSignature(data)
      : skinKind === "commontarbtn"
        ? commonTarBtnSkinSignature(data)
      : skinKind === "circletips"
        ? circleTipsSkinSignature(data)
      : skinKind === "commonview"
        ? commonViewSkinSignature(data)
      : skinKind === "versionupdate"
        ? versionUpdateSkinSignature(data)
      : skinKind === "activitycommon"
        ? activityCommonSkinSignature(data)
      : skinKind === "itemcell"
        ? itemCellSkinSignature(data)
      : skinKind === "barreddot"
        ? barRedDotSkinSignature(data)
      : skinKind === "btn"
        ? btnSkinSignature(data)
      : skinKind === "mainbtn"
        ? mainBtnSkinSignature(data)
      : skinKind === "miscbtn"
        ? miscBtnSkinSignature(data)
      : skinKind === "viewframe"
        ? viewFrameSkinSignature(data)
      : skinKind === "commoncontrol"
        ? commonControlSkinSignature(data)
      : skinKind === "rootskin"
        ? rootSkinSignature(data)
      : skinKind === "euidefault"
        ? euiDefaultSkinSignature(data)
      : skinKind === "createrole"
        ? createRoleSkinSignature(data)
      : skinKind === "inspire"
        ? inspireSkinSignature(data)
      : skinKind === "changepowerful"
        ? changePowerfulSkinSignature(data)
      : skinKind === "gonggao"
        ? gonggaoSkinSignature(data)
      : skinKind === "mainserverinfo"
        ? mainServerInfoSkinSignature(data)
      : skinKind === "caution"
        ? cautionSkinSignature(data)
      : skinKind === "guanzhi"
        ? guanzhiSkinSignature(data)
      : skinKind === "zhuanzhi"
        ? zhuanzhiSkinSignature(data)
      : skinKind === "shacheng"
        ? shachengSkinSignature(data)
      : skinKind === "ghostauto"
        ? ghostAutoSkinSignature(data)
      : skinKind === "setupdropdown"
        ? setupDropdownSkinSignature(data)
      : skinKind === "teammainadd"
        ? teamMainAddSkinSignature(data)
      : skinKind === "crystalidentify"
        ? crystalIdentifySkinSignature(data)
      : skinKind === "growway"
        ? growWaySkinSignature(data)
      : skinKind === "timing"
        ? activityTimingSkinSignature(data)
      : skinKind === "magicbossinfo"
        ? magicBossInfoSkinSignature(data)
      : skinKind === "shopbatchbuy"
        ? shopBatchBuySkinSignature(data)
      : skinKind === "dimensionboss"
        ? dimensionBossSkinSignature(data)
      : skinKind === "activitywelfare"
        ? activityWelfareSkinSignature(data)
      : skinKind === "onlinerewardstips"
        ? onlineRewardsTipsSkinSignature(data)
      : skinKind === "vipprivilege"
        ? vipPrivilegeSkinSignature(data)
      : skinKind === "roleexchange"
        ? roleExchangeSkinSignature(data)
      : skinKind === "roleequip"
        ? roleEquipSkinSignature(data)
      : skinKind === "newring"
        ? newRingSkinSignature(data)
      : skinKind === "halidom"
        ? halidomSkinSignature(data)
      : skinKind === "ringicon"
        ? ringIconSkinSignature(data)
      : skinKind === "opentreasure"
        ? openServerTreasureSkinSignature(data)
      : skinKind === "opensports"
        ? openServerSportsSkinSignature(data)
      : skinKind === "opengift"
        ? openServerGiftSkinSignature(data)
      : skinKind === "invest"
        ? investmentSkinSignature(data)
      : skinKind === "sevenday"
        ? sevenDayLoginSkinSignature(data)
      : skinKind === "fubenrank"
        ? fubenRankSkinSignature(data)
      : skinKind === "bagmisc"
        ? bagMiscSkinSignature(data)
      : skinKind === "friendmisc"
        ? friendMiscSkinSignature(data)
      : skinKind === "activitywar"
        ? activityWarSkinSignature(data)
      : skinKind === "wordformula"
        ? wordFormulaSkinSignature(data)
      : skinKind === "fourimages"
        ? fourImagesSkinSignature(data)
      : skinKind === "rechargerequest"
        ? rechargeRequestSkinSignature(data)
      : achievementDetailSkinSignature(data)}`
      + `|${configTables ? 1 : 0}`;
    if (sig === skinLive.lastSig) return;
    skinLive.lastSig = sig;
    skinLive.rebuild(data);
    return;
  }
  skinLive.state.prune({ now, counterAtk: skinCounterAtk() });
  const globalData = currentGlobal();
  const data = skinLive.state.listData({
    store: entityScene?.store ?? null,
    buffConf: (id) => configTables?.buff(id) ?? null,
    now,
    serverTimeMs: globalData?.loaded?.[8]
      ? globalData.serverTimeMs() : null,
  });
  const sig = `${data.signature}|${configTables ? 1 : 0}`
    + `|${entityScene?.store?.selfRecog ?? ""}`;
  if (sig === skinLive.lastSig) return;
  skinLive.lastSig = sig;
  skinLive.rebuild(data);
};
if (skinInfo.enabled) {
  skinNotice = "皮肤覆盖层加载中…";
  (async () => {
    const fetchText = async (rel) => {
      const res = await fetch(assetUrl(rel));
      if (!res.ok) throw new Error(`HTTP ${res.status} ${rel}`);
      return res.text();
    };
    const skin = parseExmlSkin(await fetchText(
      skinKind === "achievement"
        ? "resource/eui_skins/web/achievement/AchievementViewSkin.exml"
        : skinKind === "achievedetail"
          ? "resource/eui_skins/web/achievement/AchievementDetailedViewSkin.exml"
          : skinKind === "mail"
            ? "resource/eui_skins/web/mail/MailSkin.exml"
            : skinKind === "friend"
              ? "resource/eui_skins/web/friend/FriendViewSkin.exml"
              : skinKind === "team"
                ? "resource/eui_skins/web/team/TeamViewSkin.exml"
                : skinKind === "guild"
                  ? "resource/eui_skins/web/guild/GuildInfoViewSkin.exml"
                  : skinKind === "bag"
                    ? "resource/eui_skins/web/bag/BagViewSkin.exml"
                  : skinKind === "warehouse"
                    ? "resource/eui_skins/web/Warehouse/WarehouseWinSkin.exml"
                  : skinKind === "shop"
                    ? "resource/eui_skins/web/shop/ShopViewSkin.exml"
                  : skinKind === "role"
                    ? "resource/eui_skins/web/role/RoleViewSkin.exml"
                  : skinKind === "title"
                    ? (params.get("skintitletrack") === "custom"
                      ? "resource/eui_skins/web/role/title/TitleViewSkin2.exml"
                      : "resource/eui_skins/web/role/title/TitleViewSkin.exml")
                  : skinKind === "strengthen"
                    ? "resource/eui_skins/web/role/strengthen/StrengthenSkin.exml"
                  : skinKind === "fashion"
                    ? "resource/eui_skins/web/role/fashion/FashionSkin.exml"
                  : skinKind === "bless"
                    ? "resource/eui_skins/web/role/treasure/BlessSkin.exml"
                  : skinKind === "circle"
                    ? "resource/eui_skins/web/role/circle/CircleSkin.exml"
                  : skinKind === "meridian"
                    ? "resource/eui_skins/web/role/meridians/MeridiansViewSkin.exml"
                  : skinKind === "skill"
                    ? "resource/eui_skins/web/role/skill/SkillSkin.exml"
                  : skinKind === "ghost"
                    ? "resource/eui_skins/web/ghost/GhostSkin.exml"
                  : skinKind === "soldiersoul"
                    ? "resource/eui_skins/web/soldierSoul/SoldierSoulWinSkin.exml"
                  : skinKind === "task"
                    ? (params.get("skintab") === "2"
                      ? "resource/eui_skins/web/task/TaskInfoWinSkin2.exml"
                      : "resource/eui_skins/web/task/MainTaskWinSkin.exml")
                  : skinKind === "setting"
                    ? "resource/eui_skins/web/setup/SetUpSkin.exml"
                  : skinKind === "chat"
                    ? (params.get("skintab") === "7"
                      ? "resource/eui_skins/web/chat/ChatSkin.exml"
                      : "resource/eui_skins/web/chat/ChatWinSkin.exml")
                  : skinKind === "boss"
                    ? "resource/eui_skins/web/boss/BossSkin.exml"
                  : skinKind === "privatedeals"
                    ? (params.get("skintab") === "1"
                      ? "resource/eui_skins/web/privateDeals/IsAgreeTransPanel.exml"
                      : "resource/eui_skins/web/privateDeals/PrivateDealsWinSkin.exml")
                  : skinKind === "rolepet"
                    ? "resource/eui_skins/web/role/pet/RolePetSkin.exml"
                  : skinKind === "rule"
                    ? "resource/eui_skins/web/rule/RuleViewSkin.exml"
                  : skinKind === "tradeline"
                    ? "resource/eui_skins/web/TradeLine/TradeLineWinSkin.exml"
                  : skinKind === "fuben"
                    ? "resource/eui_skins/web/fuben/FubenSkin.exml"
                  : skinKind === "activitycopies"
                    ? "resource/eui_skins/web/activityCopies/ActivityCopiesWinSkin.exml"
                  : skinKind === "worship"
                    ? "resource/eui_skins/web/worship/WorshipWinSkin.exml"
                  : skinKind === "rank"
                    ? "resource/eui_skins/web/rank/RankViewSkin.exml"
                  : skinKind === "flyshoes"
                    ? "resource/eui_skins/web/flyshoes/FlyShoesSkin.exml"
                  : skinKind === "vip"
                    ? (params.get("skintab") === "2"
                      ? "resource/eui_skins/web/vip/VipGaimItemWinSKin.exml"
                      : "resource/eui_skins/web/vip/VipViewSkin.exml")
                  : skinKind === "cumulativeonline"
                    ? "resource/eui_skins/web/cumulativeOnline/CumulativeOnlineViewSkin.exml"
                  : skinKind === "donationrank"
                    ? "resource/eui_skins/web/donationRank/DonationRankWinSkin.exml"
                  : skinKind === "firstcharge"
                    ? "resource/eui_skins/web/activityFirstCharge/ActivityFirstChargeViewSkin.exml"
                  : skinKind === "secondcharge"
                    ? "resource/eui_skins/web/activitySecondCharge/ActivitySecondChargeViewSkin.exml"
                  : skinKind === "onlinerewards"
                    ? "resource/eui_skins/web/onlineRewards/OnlineRewardsViewSkin.exml"
                  : skinKind === "secretland"
                    ? "resource/eui_skins/web/secretLandTreasure/SecretLandTreasureViewSkin.exml"
                  : skinKind === "autorevive"
                    ? "resource/eui_skins/web/autoRevive/AutoReviveWinSkin.exml"
                  : skinKind === "mapmax"
                    ? "resource/eui_skins/web/map/MapMaxSkin.exml"
                  : skinKind === "mapmini"
                    ? "resource/eui_skins/web/map/MapMiniSkin.exml"
                  : skinKind === "call"
                    ? "resource/eui_skins/web/map/CallSkin.exml"
                  : skinKind === "violent"
                    ? "resource/eui_skins/web/violentState/ViolentStateWinSkin.exml"
                  : skinKind === "bossbox"
                    ? "resource/eui_skins/web/useItem/UseBossBoxSkin.exml"
                  : skinKind === "washredname"
                    ? "resource/eui_skins/web/npc/WashRedNameViewSkin.exml"
                  : skinKind === "shabakrewards"
                    ? "resource/eui_skins/web/npc/ShabakRewardsWinSkin.exml"
                  : skinKind === "npc"
                    ? "resource/eui_skins/web/npc/NpcSkin.exml"
                  : skinKind === "forge"
                    ? "resource/eui_skins/web/forge/ForgeViewSkin.exml"
                  : skinKind === "forgerecord"
                    ? "resource/eui_skins/web/forge/ForgeRecordSkin.exml"
                  : skinKind === "forgerecycle"
                    ? "resource/eui_skins/web/forge/ForgeRecycleViewSkin.exml"
                  : skinKind === "forgerefining"
                    ? "resource/eui_skins/web/forge/ForgeRefiningSkin.exml"
                  : skinKind === "forgeupstar"
                    ? "resource/eui_skins/web/forge/ForgeUpStarSkin.exml"
                  : skinKind === "forgesynthesis"
                    ? "resource/eui_skins/web/forge/SynthesisViewSkin.exml"
                  : skinKind === "forgewin"
                    ? "resource/eui_skins/web/forge/ForgeWinSkin.exml"
                  : skinKind === "baptismwin"
                    ? "resource/eui_skins/web/forge/ForgeWinSkin.exml"
                  : skinKind === "recyclewin"
                    ? "resource/eui_skins/web/recycle/RecycleWinSkin.exml"
                  : skinKind === "tipsskilldesc"
                    ? "resource/eui_skins/web/tips/TipsSkillDescSKin.exml"
                  : skinKind === "tipsmoney"
                    ? "resource/eui_skins/web/tips/TipsMoneySKin.exml"
                  : skinKind === "tipsbuff"
                    ? "resource/eui_skins/web/tips/TipsBuffSkin.exml"
                  : skinKind === "tipsdrop"
                    ? "resource/eui_skins/web/tips/TipsDropSkin.exml"
                  : skinKind === "tipslookrewards"
                    ? "resource/eui_skins/web/tips/TipsLookRewardsSkin.exml"
                  : skinKind === "tipssoldiersoul"
                    ? "resource/eui_skins/web/tips/TipsSoldierSoulSkin.exml"
                  : skinKind === "tipsactor"
                    ? "resource/eui_skins/web/tips/TipsActorSkin.exml"
                  : skinKind === "tipsbossrefresh"
                    ? "resource/eui_skins/web/tips/TipsBossRefreshSkin.exml"
                  : skinKind === "tipsuseitem"
                    ? "resource/eui_skins/web/tips/TipsUseItemViewSkin.exml"
                  : skinKind === "tipsuseitem2"
                    ? "resource/eui_skins/web/tips/TipsUseItemViewSkin2.exml"
                  : skinKind === "tipsgoodequip"
                    ? "resource/eui_skins/web/tips/TipsGoodEquipSkin.exml"
                  : skinKind === "tipsequipfashion"
                    ? "resource/eui_skins/web/tips/TipsEquipFashionSKin.exml"
                  : skinKind === "tipsinsuffresources"
                    ? "resource/eui_skins/web/tips/TipsInsuffResourcesSkin.exml"
                  : skinKind === "tipsequipcontrast"
                    ? "resource/eui_skins/web/tips/TipsEquipContrastSkin.exml"
                  : skinKind === "tipsstarlevel"
                    ? "resource/eui_skins/web/tips/TipsStarLevelSkin.exml"
                  : skinKind === "tipsattritem"
                    ? "resource/eui_skins/web/tips/TipsAttrItemSkin.exml"
                  : skinKind === "tipsequip"
                    ? "resource/eui_skins/web/tips/TipsEquipSKin.exml"
                  : skinKind === "getprops"
                    ? "resource/eui_skins/web/common/getProps/GetPropsViewSkin.exml"
                  : skinKind === "gaimitem"
                    ? "resource/eui_skins/web/common/getProps/GaimItemWinSKin.exml"
                  : skinKind === "giftselect"
                    ? "resource/eui_skins/web/common/CommonGiftSelectWinSKin.exml"
                  : skinKind === "giftshow"
                    ? "resource/eui_skins/web/common/CommonGiftShowSKin.exml"
                  : skinKind === "commondialog"
                    ? "resource/eui_skins/web/common/CommonDialogSkin.exml"
                  : skinKind === "commontarbtn"
                    ? "resource/eui_skins/web/common/CommonTarBtnWinSkin2.exml"
                  : skinKind === "circletips"
                    ? "resource/eui_skins/web/common/CircleTipsWinSkin.exml"
                  : skinKind === "commonview"
                    ? "resource/eui_skins/web/common/CommonViewSkin.exml"
                  : skinKind === "versionupdate"
                    ? "resource/eui_skins/web/common/VersionUpdateSkin.exml"
                  : skinKind === "activitycommon"
                    ? "resource/eui_skins/web/common/ActivityCommonViewSkin.exml"
                  : skinKind === "itemcell"
                    ? "resource/eui_skins/web/common/ItemBaseSkin.exml"
                  : skinKind === "barreddot"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/common/RedDotSkin.exml"
                      : "resource/eui_skins/web/common/bar3Skin.exml")
                  : skinKind === "btn"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/common/Btn15Skin.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/common/Btn24Skin.exml"
                      : "resource/eui_skins/web/common/Btn9Skin.exml")
                  : skinKind === "mainbtn"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/common/MainBtn5Skin.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/common/MainBtnSkin.exml"
                      : "resource/eui_skins/web/common/MainBtn3Skin.exml")
                  : skinKind === "miscbtn"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/common/ChatBtnMenuSkin.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/common/ShortcutKeyBtnSkin.exml"
                      : "resource/eui_skins/web/common/CommonBtnSkin.exml")
                  : skinKind === "viewframe"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/common/UIViewFrameSkin2.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/common/UIViewFrameSkin.exml"
                      : "resource/eui_skins/web/common/ViewBgWin1Skin.exml")
                  : skinKind === "commoncontrol"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/common/monsterTalk/MonsterTalkSkin.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/common/moneyPanelSkin.exml"
                      : "resource/eui_skins/web/common/CheckBox2.exml")
                  : skinKind === "rootskin"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/GameFightSceneSkin.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/bloodBarSkin5.exml"
                      : "resource/eui_skins/web/Btn23Skin.exml")
                  : skinKind === "euidefault"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/ScrollerSkin.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/TextInputSkin.exml"
                      : "resource/eui_skins/RadioButtonSkin.exml")
                  : skinKind === "createrole"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/CreateRole/ChangeNameViewSkin.exml"
                      : params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/CreateRole/SwitchPlayerItemSkin.exml"
                      : "resource/eui_skins/web/CreateRole/CreateRole2Skin.exml")
                  : skinKind === "inspire"
                    ? (params.get("skinpage") === "1"
                        || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/inspire/InspireItemSkin.exml"
                      : "resource/eui_skins/web/inspire/InspireSkin.exml")
                  : skinKind === "changepowerful"
                    ? (params.get("skinpage") === "1"
                        || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/changePowerful/ChangePowerfulItemSkin.exml"
                      : "resource/eui_skins/web/changePowerful/ChangePowerfulSkin.exml")
                  : skinKind === "gonggao"
                    ? (params.get("skinpage") === "1"
                        || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/gonggao/ShengQuNoticeWinSkin.exml"
                      : "resource/eui_skins/web/gonggao/GongGaoWinSkin.exml")
                  : skinKind === "mainserverinfo"
                    ? "resource/eui_skins/web/mainServerInfo/MainServerInfoWinSkin.exml"
                  : skinKind === "caution"
                    ? "resource/eui_skins/web/caution/CautionViewSkin.exml"
                  : skinKind === "guanzhi"
                    ? "resource/eui_skins/web/role/guanzhi/GuanZhiSkin.exml"
                  : skinKind === "zhuanzhi"
                    ? "resource/eui_skins/web/zhuanzhi/ZhuanZhiSkin.exml"
                  : skinKind === "shacheng"
                    ? "resource/eui_skins/web/scStarcraft/ShaChengStarcraftWinSkin.exml"
                  : skinKind === "ghostauto"
                    ? "resource/eui_skins/web/ghost/GhostAutoViewSkin.exml"
                  : skinKind === "setupdropdown"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/setup/SetAIDropDownSkin.exml"
                      : "resource/eui_skins/web/setup/SetDropDownSkin.exml")
                  : skinKind === "teammainadd"
                    ? (params.get("skinpage") === "1"
                        || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/team/TeamAddViewSkin.exml"
                      : "resource/eui_skins/web/team/TeamMainViewSkin.exml")
                  : skinKind === "crystalidentify"
                    ? (params.get("skinpage") === "1"
                        || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/crystalIdentify/CrystalIdentifyItemSkin.exml"
                      : "resource/eui_skins/web/crystalIdentify/CrystalIdentifyWinSkin.exml")
                  : skinKind === "growway"
                    ? (params.get("skinpage") === "1"
                        || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/growway/GrowWayRendererSkin.exml"
                      : "resource/eui_skins/web/growway/GrowWaySkin.exml")
                  : skinKind === "timing"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/timing/ActivityTimingSkin2.exml"
                      : "resource/eui_skins/web/timing/ActivityTimingSkin1.exml")
                  : skinKind === "magicbossinfo"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/boss/MagicBossInfoShowSkin3.exml"
                      : params.get("skinpage") === "0"
                      ? "resource/eui_skins/web/boss/MagicBossInfoShowSkin2.exml"
                      : "resource/eui_skins/web/boss/MagicBossInfoShowSkin.exml")
                  : skinKind === "shopbatchbuy"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/shop/ShopTarBtnItemSkin.exml"
                      : "resource/eui_skins/web/shop/ShopBatchBuySkin.exml")
                  : skinKind === "dimensionboss"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/dimensionBoss/DimensionBossRoleInfoSkin.exml"
                      : "resource/eui_skins/web/dimensionBoss/DimensionBossSkin.exml")
                  : skinKind === "activitywelfare"
                    ? "resource/eui_skins/web/activityWelfare/ActivityWlelfareViewSkin.exml"
                  : skinKind === "onlinerewardstips"
                    ? "resource/eui_skins/web/onlineRewards/OnlineRewardsTipsViewSkin.exml"
                  : skinKind === "vipprivilege"
                    ? "resource/eui_skins/web/vipPrivilege/VipPrivilegeViewSkin.exml"
                  : skinKind === "roleexchange"
                    ? "resource/eui_skins/web/role/exchange/RoleExchangSkin.exml"
                  : skinKind === "roleequip"
                    ? (params.get("skinpage") === "1"
                      || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/role/equip/RoleAttrItemSkin.exml"
                      : "resource/eui_skins/web/role/equip/StateSkin.exml")
                  : skinKind === "newring"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/role/newRing/NewRingTabItenSkin.exml"
                      : "resource/eui_skins/web/role/newRing/NewRingSkin.exml")
                  : skinKind === "halidom"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/role/halidom/WeaponSoulItemViewSkin.exml"
                      : "resource/eui_skins/web/role/halidom/RoleWeaponSoulViewSkin.exml")
                  : skinKind === "ringicon"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/role/ring/RingIconItemSkin2.exml"
                      : "resource/eui_skins/web/role/ring/RingIconItemSkin.exml")
                  : skinKind === "opentreasure"
                    ? (params.get("skinpage") === "1"
                      || params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/openServerTreasure/OpenServerTreasureWinSkin.exml"
                      : "resource/eui_skins/web/openServerTreasure/OpenServerTreasureViewSkin.exml")
                  : skinKind === "opensports"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/openServerSports/OpenServerSportsWinSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/openServerSports/OpenServerSportsItemSkin.exml"
                      : "resource/eui_skins/web/openServerSports/OpenServerSportsViewSkin.exml")
                  : skinKind === "opengift"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/openServerGift/OpenServerGiftWinSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/openServerGift/Gift/OpenServerGiftItemSkin.exml"
                      : "resource/eui_skins/web/openServerGift/Gift/OpenServerGiftViewSkin.exml")
                  : skinKind === "invest"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/openServerGift/Investment/InvestmentItemSkin.exml"
                      : "resource/eui_skins/web/openServerGift/Investment/InvestmentViewSkin.exml")
                  : skinKind === "sevenday"
                    ? (params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/openServerGift/sevenDay/SevenDayItemViewSkin.exml"
                      : "resource/eui_skins/web/openServerGift/sevenDay/SevenDayLoginViewSkin.exml")
                  : skinKind === "fubenrank"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/fuben/FubenRankPagSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/fuben/FubenScoreSkin.exml"
                      : params.get("skinpage") === "3"
                      ? "resource/eui_skins/web/fuben/FubenRankItemSkin.exml"
                      : params.get("skinpage") === "4"
                      ? "resource/eui_skins/web/fuben/FubenScoreItemSkin.exml"
                      : "resource/eui_skins/web/fuben/FubenRankSkin.exml")
                  : skinKind === "bagmisc"
                    ? (params.get("skinpage") === "1"
                      || params.get("skinpage") === "4"
                      ? "resource/eui_skins/web/bag/BagGoldChangeSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/bag/BagItemSplitSkin.exml"
                      : params.get("skinpage") === "3"
                      ? "resource/eui_skins/web/bag/BagRecycleSkin.exml"
                      : "resource/eui_skins/web/bag/BagBatchUseSkin.exml")
                  : skinKind === "friendmisc"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/friend/FriendBlackListItemSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/friend/FriendColorBtnSkin.exml"
                      : params.get("skinpage") === "3"
                      ? "resource/eui_skins/web/friend/FriendColorMenuViewSkin.exml"
                      : params.get("skinpage") === "4"
                      ? "resource/eui_skins/web/friend/FriendFunMenuBtnSkin.exml"
                      : params.get("skinpage") === "5"
                      ? "resource/eui_skins/web/friend/FriendFunMenuViewSkin.exml"
                      : params.get("skinpage") === "6"
                      ? "resource/eui_skins/web/friend/FriendHederSkin.exml"
                      : params.get("skinpage") === "7"
                      ? "resource/eui_skins/web/friend/FriendQQItemSkin.exml"
                      : params.get("skinpage") === "8"
                      ? "resource/eui_skins/web/friend/FriendViewPageSkin.exml"
                      : "resource/eui_skins/web/friend/FriendAddViewSkin.exml")
                  : skinKind === "activitywar"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/activityWar/ActivityWarButtonSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/activityWar/ActivityWarItemViewSkin.exml"
                      : params.get("skinpage") === "3"
                      ? "resource/eui_skins/web/activityWar/ActivityWarTaskItemViewSkin.exml"
                      : params.get("skinpage") === "4"
                      ? "resource/eui_skins/web/activityWar/ActivityWarGiftAdvViewSkin.exml"
                      : params.get("skinpage") === "5"
                      ? "resource/eui_skins/web/activityWar/ActivityWarGiftAdvGoodsViewSkin.exml"
                      : params.get("skinpage") === "6"
                      ? "resource/eui_skins/web/activityWar/ActivityWarGiftGoodsViewSkin.exml"
                      : params.get("skinpage") === "7"
                      ? "resource/eui_skins/web/activityWar/WarShopItemViewSkin.exml"
                      : "resource/eui_skins/web/activityWar/ActivityWarViewSkin.exml")
                  : skinKind === "wordformula"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/role/wordFormula/WordFormulaItemViewSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/role/wordFormula/WordFormulaLevelUpWinSkin.exml"
                      : params.get("skinpage") === "3"
                      ? "resource/eui_skins/web/role/wordFormula/WordFormulaShowInfoViewSkin.exml"
                      : "resource/eui_skins/web/role/wordFormula/WordFormulaViewSkin.exml")
                  : skinKind === "fourimages"
                    ? (params.get("skinpage") === "1"
                      ? "resource/eui_skins/web/role/fourImages/FourImagesItemViewSkin.exml"
                      : params.get("skinpage") === "2"
                      ? "resource/eui_skins/web/role/fourImages/FourImageLevelUpWinSkin.exml"
                      : params.get("skinpage") === "3"
                      ? "resource/eui_skins/web/role/fourImages/FourImagesShowInfoViewSkin.exml"
                      : params.get("skinpage") === "4"
                      ? "resource/eui_skins/web/role/fourImages/FourImagesStarViewSkin.exml"
                      : params.get("skinpage") === "5"
                      ? "resource/eui_skins/web/role/fourImages/FourImagesLevelViewSkin.exml"
                      : params.get("skinpage") === "6"
                      ? "resource/eui_skins/web/role/fourImages/FourImagesInfoLevelViewSkin.exml"
                      : "resource/eui_skins/web/role/fourImages/FourImagesViewSkin.exml")
                  : skinKind === "rechargerequest"
                    ? "resource/eui_skins/web/recharge/RechargeRequestSkin.exml"
                  : skinKind === "recharge"
                    ? "resource/eui_skins/web/recharge/RechargeSkin.exml"
            : "resource/eui_skins/web/main/MainBottomSkin.exml"));
    const resIndex = parseResIndex(JSON.parse(await fetchText(
      "resource_Publish/default.res.json")));
    // skinName 引用闭包: 索引缺失不崩页, 退回未展开并显形
    let skinFor = null;
    let skinIndexInfo = { loaded: false };
    try {
      const index = parseSkinIndex(JSON.parse(await fetchText(
        "resource/eui_skins/skin-index.json")));
      const closure = await loadSkinClosure(
        { rootSkin: skin, index, fetchText });
      skinFor = closure.skinFor;
      if (skinKind === "soldiersoul"
          || skinKind === "setting"
          || skinKind === "tradeline"
          || skinKind === "forgewin"
          || skinKind === "baptismwin"
          || skinKind === "recyclewin") {
        // 子视图皮肤不在主皮肤引用闭包内
        // (旧代码动态创建子 view): 兵魂四
        // 子视图/设置七子页/交易行四子
        // 视图/锻造父壳升星子面板皮肤
        // +各自引用闭包一并拉齐
        const merged = new Map(closure.skins);
        for (const rel of (skinKind === "setting"
            ? SETTING_VIEW_SKIN_RELS
            : skinKind === "tradeline"
              ? TRADE_LINE_VIEW_SKIN_RELS
            : skinKind === "forgewin"
              ? ["resource/eui_skins/web/forge/ForgeUpStarSkin.exml"]
            : skinKind === "baptismwin"
              ? ["resource/eui_skins/web/forge/ForgeRefiningSkin.exml"]
            : skinKind === "recyclewin"
              ? ["resource/eui_skins/web/forge/ForgeRecycleViewSkin.exml",
                 "resource/eui_skins/web/forge/SynthesisViewSkin.exml"]
              : Object.values(
                  SOUL_VIEW_SKIN_RELS))) {
          const subSkin = parseExmlSkin(
            await fetchText(rel));
          merged.set(subSkin.className, subSkin);
          const subClosure = await loadSkinClosure(
            { rootSkin: subSkin, index,
              fetchText });
          for (const [name, sub]
              of subClosure.skins)
            merged.set(name, sub);
          closure.missing.push(
            ...subClosure.missing);
          closure.failed.push(
            ...subClosure.failed);
        }
        skinFor = (name) => merged.get(name)
          ?? null;
        closure.skins = merged;
      }
      skinIndexInfo = { loaded: true, indexSize: index.size,
        closureSize: closure.skins.size,
        missing: closure.missing,
        failed: closure.failed.map((f) => f.className) };
    } catch (e) {
      skinIndexInfo = { loaded: false, error: e.message };
    }
    // canvas 字宽真测 (同旧 egret.web measureText)
    const measureCtx = document.createElement("canvas").getContext("2d");
    const measureText = (text, style) => {
      measureCtx.font = `${style.italic ? "italic " : ""}`
        + `${style.bold ? "bold " : ""}${style.size}px ${style.fontFamily}`;
      return measureCtx.measureText(text).width;
    };
    // 列表真实数据 (?skinbuff=<buffId,...> 按 BuffConf 分流喂
    // buffList/buffList1/saviorBuff; ?skinattack=1 合成两名
    // 攻击者验 attackList 赋值; 无参数则三列表无数据不展开,
    // 同旧网页版进图前状态。live 实体 buff 接入待覆盖层重建)
    let listData = null;
    if (skinKind === "achievement" || skinKind === "achievedetail"
        || skinKind === "mail" || skinKind === "friend"
        || skinKind === "team" || skinKind === "guild"
        || skinKind === "bag" || skinKind === "warehouse"
        || skinKind === "shop" || skinKind === "role"
        || skinKind === "title"
        || skinKind === "strengthen"
        || skinKind === "fashion"
        || skinKind === "bless"
        || skinKind === "circle"
        || skinKind === "meridian"
        || skinKind === "skill"
        || skinKind === "ghost"
        || skinKind === "soldiersoul"
        || skinKind === "task"
        || skinKind === "setting"
        || skinKind === "chat"
        || skinKind === "boss"
        || skinKind === "privatedeals"
        || skinKind === "rolepet"
        || skinKind === "rule"
        || skinKind === "tradeline"
        || skinKind === "fuben"
      || skinKind === "activitycopies"
      || skinKind === "worship"
      || skinKind === "rank"
      || skinKind === "flyshoes"
      || skinKind === "vip"
      || skinKind === "cumulativeonline"
      || skinKind === "donationrank"
      || skinKind === "firstcharge"
      || skinKind === "secondcharge"
      || skinKind === "onlinerewards"
      || skinKind === "secretland"
      || skinKind === "autorevive"
      || skinKind === "mapmax"
      || skinKind === "mapmini"
      || skinKind === "call"
      || skinKind === "violent"
      || skinKind === "bossbox"
      || skinKind === "washredname"
      || skinKind === "shabakrewards"
      || skinKind === "npc"
      || skinKind === "recharge"
      || skinKind === "rechargerequest"
      || skinKind === "forge"
      || skinKind === "forgerecord"
      || skinKind === "forgerecycle"
      || skinKind === "forgerefining"
      || skinKind === "forgeupstar"
      || skinKind === "forgesynthesis"
      || skinKind === "forgewin"
      || skinKind === "baptismwin"
      || skinKind === "recyclewin"
      || skinKind === "tipsskilldesc"
      || skinKind === "tipsmoney"
      || skinKind === "tipsbuff"
      || skinKind === "tipsdrop"
      || skinKind === "tipslookrewards"
      || skinKind === "tipssoldiersoul"
      || skinKind === "tipsactor"
      || skinKind === "tipsbossrefresh"
      || skinKind === "tipsuseitem"
      || skinKind === "tipsuseitem2"
      || skinKind === "tipsgoodequip"
      || skinKind === "tipsequipfashion"
      || skinKind
        === "tipsinsuffresources"
      || skinKind
        === "tipsequipcontrast"
        || skinKind
        === "tipsstarlevel"
        || skinKind
        === "tipsattritem"
      || skinKind
        === "tipsequip"
      || skinKind
        === "getprops"
      || skinKind
        === "gaimitem"
      || skinKind
        === "giftselect"
      || skinKind
        === "giftshow"
      || skinKind
        === "commondialog"
      || skinKind
        === "commontarbtn"
      || skinKind
        === "circletips"
      || skinKind
        === "commonview"
      || skinKind
        === "versionupdate"
      || skinKind
        === "activitycommon"
      || skinKind
        === "itemcell"
        || skinKind
        === "barreddot"
      || skinKind
        === "btn"
      || skinKind
        === "mainbtn"
      || skinKind
        === "miscbtn"
      || skinKind
        === "viewframe"
      || skinKind
        === "commoncontrol"
      || skinKind
        === "rootskin"
      || skinKind
        === "euidefault"
      || skinKind
        === "createrole"
      || skinKind
        === "inspire"
      || skinKind
        === "changepowerful"
      || skinKind
        === "gonggao"
      || skinKind
        === "mainserverinfo"
      || skinKind
        === "caution"
      || skinKind
        === "guanzhi"
        || skinKind
        === "zhuanzhi"
        || skinKind
        === "shacheng"
        || skinKind
        === "ghostauto"
        || skinKind
        === "setupdropdown"
      || skinKind
        === "teammainadd"
      || skinKind
        === "crystalidentify"
      || skinKind
        === "growway"
      || skinKind
        === "timing"
      || skinKind
        === "magicbossinfo"
      || skinKind
        === "shopbatchbuy"
      || skinKind
        === "dimensionboss"
        || skinKind
        === "activitywelfare"
      || skinKind
        === "onlinerewardstips"
      || skinKind
        === "vipprivilege"
        || skinKind
        === "roleexchange"
      || skinKind
        === "roleequip"
        || skinKind
        === "newring"
      || skinKind
        === "halidom"
      || skinKind
        === "ringicon"
      || skinKind
        === "opentreasure"
      || skinKind
        === "opensports"
      || skinKind
        === "opengift"
      || skinKind
        === "invest"
      || skinKind
        === "sevenday"
      || skinKind
        === "fubenrank"
      || skinKind
        === "bagmisc"
      || skinKind
        === "friendmisc"
      || skinKind
        === "activitywar"
      || skinKind
        === "wordformula"
      || skinKind
        === "fourimages"
      ) {
      if (configPromise) await configPromise.catch(() => null);
      listData = skinKind === "achievement"
        ? buildAchievementSkinData()
        : skinKind === "mail" ? buildMailSkinData()
        : skinKind === "friend" ? buildFriendSkinData()
        : skinKind === "team" ? buildTeamSkinData()
        : skinKind === "guild" ? buildGuildSkinData()
        : skinKind === "bag" ? buildBagSkinData()
        : skinKind === "warehouse" ? buildWarehouseSkinData()
        : skinKind === "shop" ? buildShopSkinData()
        : skinKind === "role" ? buildRoleSkinData()
        : skinKind === "title" ? buildTitleSkinData()
        : skinKind === "strengthen"
          ? buildStrengthenSkinData()
        : skinKind === "fashion"
          ? buildFashionSkinData()
        : skinKind === "bless"
          ? buildBlessSkinData()
        : skinKind === "circle"
          ? buildCircleSkinData()
        : skinKind === "meridian"
          ? buildMeridianSkinData()
        : skinKind === "skill"
          ? buildSkillSkinData()
        : skinKind === "ghost"
          ? buildGhostSkinData()
        : skinKind === "soldiersoul"
          ? buildSoldierSoulSkinData()
        : skinKind === "task"
          ? buildTaskSkinData()
        : skinKind === "setting"
          ? buildSettingSkinData()
        : skinKind === "chat"
          ? buildChatSkinData()
        : skinKind === "boss"
          ? buildBossSkinData()
        : skinKind === "privatedeals"
          ? buildPrivateDealsSkinData()
        : skinKind === "rolepet"
          ? buildRolePetSkinData()
        : skinKind === "rule"
          ? buildRuleSkinData()
        : skinKind === "tradeline"
          ? buildTradeLineSkinData()
        : skinKind === "fuben"
          ? buildFubenSkinData()
        : skinKind === "activitycopies"
          ? buildActivityCopiesSkinData()
        : skinKind === "worship"
          ? buildWorshipSkinData()
        : skinKind === "rank"
          ? buildRankSkinData()
        : skinKind === "flyshoes"
          ? buildFlyShoesSkinData()
        : skinKind === "vip"
          ? buildVipSkinData()
        : skinKind === "cumulativeonline"
          ? buildCumulativeOnlineSkinData()
        : skinKind === "donationrank"
          ? buildDonationRankSkinData()
        : skinKind === "firstcharge"
          ? buildFirstChargeSkinData()
        : skinKind === "secondcharge"
          ? buildSecondChargeSkinData()
        : skinKind === "onlinerewards"
          ? buildOnlineRewardsSkinData()
        : skinKind === "secretland"
          ? buildSecretLandSkinData()
        : skinKind === "autorevive"
          ? buildAutoReviveSkinData()
        : skinKind === "mapmax"
          ? buildMapMaxSkinData()
        : skinKind === "mapmini"
          ? buildMapMiniSkinData()
        : skinKind === "call"
          ? buildCallSkinData()
        : skinKind === "violent"
          ? buildViolentSkinData()
        : skinKind === "bossbox"
          ? buildBossBoxSkinData()
        : skinKind === "washredname"
          ? buildWashRedNameSkinData()
        : skinKind === "shabakrewards"
          ? buildShabakRewardsSkinData()
        : skinKind === "npc"
          ? buildNpcSkinData()
        : skinKind === "recharge"
          ? buildRechargeSkinData()
        : skinKind === "forge"
          ? buildForgeSkinData()
        : skinKind === "forgerecord"
          ? buildForgeRecordSkinData()
        : skinKind === "forgerecycle"
          ? buildForgeRecycleSkinData()
        : skinKind === "forgerefining"
          ? buildForgeRefiningSkinData()
        : skinKind === "forgeupstar"
          ? buildForgeUpStarSkinData()
        : skinKind === "forgesynthesis"
          ? buildForgeSynthesisSkinData()
        : skinKind === "forgewin"
          ? buildForgeWinSkinData()
        : skinKind === "baptismwin"
          ? buildBaptismWinSkinData()
        : skinKind === "recyclewin"
          ? buildRecycleWinSkinData()
        : skinKind === "tipsskilldesc"
          ? buildTipsSkillDescSkinData()
        : skinKind === "tipsmoney"
          ? buildTipsMoneySkinData()
        : skinKind === "tipsbuff"
          ? buildTipsBuffSkinData()
        : skinKind === "tipsdrop"
          ? buildTipsDropSkinData()
        : skinKind === "tipslookrewards"
          ? buildTipsLookRewardsSkinData()
        : skinKind === "tipssoldiersoul"
          ? buildTipsSoldierSoulSkinData()
        : skinKind === "tipsactor"
          ? buildTipsActorSkinData()
        : skinKind === "tipsbossrefresh"
          ? buildTipsBossRefreshSkinData()
        : skinKind === "tipsuseitem"
          ? buildTipsUseItemSkinData()
        : skinKind === "tipsuseitem2"
          ? buildTipsUseItem2SkinData()
        : skinKind === "tipsgoodequip"
          ? buildTipsGoodEquipSkinData()
        : skinKind === "tipsequipfashion"
          ? buildTipsEquipFashionSkinData()
        : skinKind === "tipsinsuffresources"
          ? buildTipsInsuffResourcesSkinData()
        : skinKind === "tipsequipcontrast"
          ? buildTipsEquipContrastSkinData()
        : skinKind === "tipsstarlevel"
          ? buildTipsStarLevelSkinData()
        : skinKind === "tipsattritem"
          ? buildTipsAttrItemSkinData()
        : skinKind === "tipsequip"
          ? buildTipsEquipSkinData()
        : skinKind === "getprops"
          ? buildGetPropsSkinData()
        : skinKind === "gaimitem"
          ? buildGaimItemSkinData()
        : skinKind === "giftselect"
          ? buildGiftSelectSkinData(
              params.get("skinpage"))
        : skinKind === "giftshow"
          ? buildGiftShowSkinData(
              params.get("skinpage"))
        : skinKind === "commondialog"
          ? buildCommonDialogSkinData(
              params.get("skinpage"))
        : skinKind === "commontarbtn"
          ? buildCommonTarBtnSkinData(
              params.get("skinpage"))
        : skinKind === "circletips"
          ? buildCircleTipsSkinData(
              params.get("skinpage"))
        : skinKind === "commonview"
          ? buildCommonViewSkinData(
              params.get("skinpage"))
        : skinKind === "versionupdate"
          ? buildVersionUpdateSkinData(
              params.get("skinpage"))
        : skinKind === "activitycommon"
          ? buildActivityCommonSkinData(
              params.get("skinpage"))
        : skinKind === "itemcell"
          ? buildItemCellSkinData(
              params.get("skinpage"))
        : skinKind === "barreddot"
          ? buildBarRedDotSkinData(
              params.get("skinpage"))
        : skinKind === "btn"
          ? buildBtnSkinData(
              params.get("skinpage"))
        : skinKind === "mainbtn"
          ? buildMainBtnSkinData(
              params.get("skinpage"))
        : skinKind === "miscbtn"
          ? buildMiscBtnSkinData(
              params.get("skinpage"))
        : skinKind === "viewframe"
          ? buildViewFrameSkinData(
              params.get("skinpage"))
        : skinKind === "commoncontrol"
          ? buildCommonControlSkinData(
              params.get("skinpage"))
        : skinKind === "rootskin"
          ? buildRootSkinData(
              params.get("skinpage"))
        : skinKind === "euidefault"
          ? buildEuiDefaultSkinData(
              params.get("skinpage"))
        : skinKind === "createrole"
          ? buildCreateRoleSkinData(
              params.get("skinpage"))
        : skinKind === "inspire"
          ? buildInspireSkinData(
              params.get("skinpage"))
        : skinKind === "changepowerful"
          ? buildChangePowerfulSkinData(
              params.get("skinpage"))
        : skinKind === "gonggao"
          ? buildGonggaoSkinData(
              params.get("skinpage"))
        : skinKind === "mainserverinfo"
          ? buildMainServerInfoSkinData(
              params.get("skinpage"))
        : skinKind === "caution"
          ? buildCautionSkinData(
              params.get("skinpage"))
        : skinKind === "guanzhi"
          ? buildGuanzhiSkinData(
              params.get("skinpage"))
        : skinKind === "zhuanzhi"
          ? buildZhuanzhiSkinData(
              params.get("skinpage"))
        : skinKind === "shacheng"
          ? buildShachengSkinData(
              params.get("skinpage"))
        : skinKind === "ghostauto"
          ? buildGhostAutoSkinData(
              params.get("skinpage"))
        : skinKind === "setupdropdown"
          ? buildSetupDropdownSkinData(
              params.get("skinpage"))
        : skinKind === "teammainadd"
          ? buildTeamMainAddSkinData(
              params.get("skinpage"))
        : skinKind === "crystalidentify"
          ? buildCrystalIdentifySkinData(
              params.get("skinpage"))
        : skinKind === "growway"
          ? buildGrowWaySkinData(
              params.get("skinpage"))
        : skinKind === "timing"
          ? buildTimingSkinData(
              params.get("skinpage"))
        : skinKind === "magicbossinfo"
          ? buildMagicBossInfoSkinData(
              params.get("skinpage"))
        : skinKind === "shopbatchbuy"
          ? buildShopBatchBuySkinData(
              params.get("skinpage"))
        : skinKind === "dimensionboss"
          ? buildDimensionBossSkinData(
              params.get("skinpage"))
        : skinKind === "activitywelfare"
          ? buildActivityWelfareSkinData(
              params.get("skinpage"))
        : skinKind === "onlinerewardstips"
          ? buildOnlineRewardsTipsSkinData(
              params.get("skinpage"))
        : skinKind === "vipprivilege"
          ? buildVipPrivilegeSkinData(
              params.get("skinpage"))
        : skinKind === "roleexchange"
          ? buildRoleExchangeSkinData(
              params.get("skinpage"))
        : skinKind === "roleequip"
          ? buildRoleEquipSkinData(
              params.get("skinpage"))
        : skinKind === "newring"
          ? buildNewRingSkinData(
              params.get("skinpage"))
        : skinKind === "halidom"
          ? buildHalidomSkinData(
              params.get("skinpage"))
        : skinKind === "ringicon"
          ? buildRingIconSkinData(
              params.get("skinpage"))
        : skinKind === "opentreasure"
          ? buildOpenTreasureSkinData(
              params.get("skinpage"))
        : skinKind === "opensports"
          ? buildOpenSportsSkinData(
              params.get("skinpage"))
        : skinKind === "opengift"
          ? buildOpenGiftSkinData(
              params.get("skinpage"))
        : skinKind === "invest"
          ? buildInvestSkinData(
              params.get("skinpage"))
        : skinKind === "sevenday"
          ? buildSevenDaySkinData(
              params.get("skinpage"))
        : skinKind === "fubenrank"
          ? buildFubenRankSkinData(
              params.get("skinpage"))
        : skinKind === "bagmisc"
          ? buildBagMiscSkinData(
              params.get("skinpage"))
        : skinKind === "friendmisc"
          ? buildFriendMiscSkinData(
              params.get("skinpage"))
        : skinKind === "activitywar"
          ? buildActivityWarSkinData(
              params.get("skinpage"))
        : skinKind === "wordformula"
          ? buildWordFormulaSkinData(
              params.get("skinpage"))
        : skinKind === "fourimages"
          ? buildFourImagesSkinData(
              params.get("skinpage"))
        : skinKind === "rechargerequest"
          ? buildRechargeRequestSkinData()
        : buildAchievementDetailSkinData();
      skinLive.lastSig = `${skinKind === "achievement"
        ? achievementSkinSignature(listData)
        : skinKind === "mail" ? mailSkinSignature(listData)
        : skinKind === "friend" ? friendSkinSignature(listData)
        : skinKind === "team" ? teamSkinSignature(listData)
        : skinKind === "guild" ? guildSkinSignature(listData)
        : skinKind === "bag" ? bagSkinSignature(listData)
        : skinKind === "warehouse"
          ? warehouseSkinSignature(listData)
        : skinKind === "shop"
          ? shopSkinSignature(listData)
          : skinKind === "role"
          ? roleSkinSignature(listData)
          : skinKind === "title"
          ? titleSkinSignature(listData)
          : skinKind === "strengthen"
          ? strengthenSkinSignature(listData)
          : skinKind === "fashion"
          ? fashionSkinSignature(listData)
          : skinKind === "bless"
          ? blessSkinSignature(listData)
          : skinKind === "circle"
          ? circleSkinSignature(listData)
          : skinKind === "meridian"
          ? meridianSkinSignature(listData)
          : skinKind === "skill"
          ? skillSkinSignature(listData)
          : skinKind === "ghost"
          ? ghostSkinSignature(listData)
          : skinKind === "soldiersoul"
          ? soldierSoulSkinSignature(listData)
          : skinKind === "task"
          ? taskSkinSignature(listData)
          : skinKind === "setting"
          ? settingSkinSignature(listData)
        : skinKind === "chat"
          ? chatSkinSignature(listData)
        : skinKind === "boss"
          ? bossSkinSignature(listData)
        : skinKind === "privatedeals"
          ? privateDealsSkinSignature(listData)
        : skinKind === "rolepet"
          ? rolePetSkinSignature(listData)
        : skinKind === "rule"
          ? ruleSkinSignature(listData)
        : skinKind === "tradeline"
          ? tradeLineSkinSignature(listData)
        : skinKind === "fuben"
          ? fubenSkinSignature(listData)
        : skinKind === "activitycopies"
          ? activityCopiesSkinSignature(listData)
        : skinKind === "worship"
          ? worshipSkinSignature(listData)
        : skinKind === "rank"
          ? rankSkinSignature(listData)
        : skinKind === "flyshoes"
          ? flyShoesSkinSignature(listData)
        : skinKind === "vip"
          ? vipSkinSignature(listData)
        : skinKind === "cumulativeonline"
          ? cumulativeOnlineSkinSignature(listData)
        : skinKind === "donationrank"
          ? donationRankSkinSignature(listData)
        : skinKind === "firstcharge"
          ? firstChargeSkinSignature(listData)
        : skinKind === "secondcharge"
          ? secondChargeSkinSignature(listData)
        : skinKind === "onlinerewards"
          ? onlineRewardsSkinSignature(listData)
        : skinKind === "secretland"
          ? secretLandSkinSignature(listData)
        : skinKind === "autorevive"
          ? autoReviveSkinSignature(listData)
        : skinKind === "mapmax"
          ? mapMaxSkinSignature(listData)
        : skinKind === "mapmini"
          ? mapMiniSkinSignature(listData)
        : skinKind === "call"
          ? callSkinSignature(listData)
        : skinKind === "violent"
          ? violentSkinSignature(listData)
        : skinKind === "bossbox"
          ? bossBoxSkinSignature(listData)
        : skinKind === "washredname"
          ? washRedNameSkinSignature(listData)
        : skinKind === "shabakrewards"
          ? shabakRewardsSkinSignature(listData)
        : skinKind === "npc"
          ? npcSkinSignature(listData)
        : skinKind === "recharge"
          ? rechargeSkinSignature(listData)
        : skinKind === "forge"
          ? forgeSkinSignature(
              listData)
        : skinKind === "forgerecord"
          ? forgeRecordSkinSignature(
              listData)
        : skinKind === "forgerecycle"
          ? forgeRecycleSkinSignature(
              listData)
        : skinKind === "forgerefining"
          ? forgeRefiningSkinSignature(
              listData)
        : skinKind === "forgeupstar"
          ? forgeUpStarSkinSignature(
              listData)
        : skinKind === "forgesynthesis"
          ? forgeSynthesisSkinSignature(
              listData)
        : skinKind === "forgewin"
          ? forgeWinSkinSignature(
              listData)
        : skinKind === "baptismwin"
          ? baptismWinSkinSignature(
              listData)
        : skinKind === "recyclewin"
          ? recycleWinSkinSignature(
              listData)
        : skinKind === "tipsskilldesc"
          ? tipsSkillDescSkinSignature(
              listData)
        : skinKind === "tipsmoney"
          ? tipsMoneySkinSignature(
              listData)
        : skinKind === "tipsbuff"
          ? tipsBuffSkinSignature(
              listData)
        : skinKind === "tipsdrop"
          ? tipsDropSkinSignature(
              listData)
        : skinKind === "tipslookrewards"
          ? tipsLookRewardsSkinSignature(
              listData)
        : skinKind === "tipssoldiersoul"
          ? tipsSoldierSoulSkinSignature(
              listData)
        : skinKind === "tipsactor"
          ? tipsActorSkinSignature(
              listData)
        : skinKind === "tipsbossrefresh"
          ? tipsBossRefreshSkinSignature(
              listData)
        : skinKind === "tipsuseitem"
          ? tipsUseItemSkinSignature(
              listData)
        : skinKind === "tipsuseitem2"
          ? tipsUseItem2SkinSignature(
              listData)
        : skinKind === "tipsgoodequip"
          ? tipsGoodEquipSkinSignature(
              listData)
        : skinKind === "tipsequipfashion"
          ? tipsEquipFashionSkinSignature(
              listData)
        : skinKind === "tipsinsuffresources"
          ? tipsInsuffResourcesSkinSignature(
              listData)
        : skinKind === "tipsequipcontrast"
          ? tipsEquipContrastSkinSignature(
              listData)
        : skinKind === "tipsstarlevel"
          ? tipsStarLevelSkinSignature(
              listData)
        : skinKind === "tipsattritem"
          ? tipsAttrItemSkinSignature(
              listData)
        : skinKind === "tipsequip"
          ? tipsEquipSkinSignature(
              listData)
        : skinKind === "getprops"
          ? getPropsSkinSignature(
              listData)
        : skinKind === "gaimitem"
          ? gaimItemSkinSignature(
              listData)
        : skinKind === "giftselect"
          ? giftSelectSkinSignature(
              listData)
        : skinKind === "giftshow"
          ? giftShowSkinSignature(
              listData)
        : skinKind === "commondialog"
          ? commonDialogSkinSignature(
              listData)
        : skinKind === "commontarbtn"
          ? commonTarBtnSkinSignature(
              listData)
        : skinKind === "circletips"
          ? circleTipsSkinSignature(
              listData)
        : skinKind === "commonview"
          ? commonViewSkinSignature(
              listData)
        : skinKind === "versionupdate"
          ? versionUpdateSkinSignature(
              listData)
        : skinKind === "activitycommon"
          ? activityCommonSkinSignature(
              listData)
        : skinKind === "itemcell"
          ? itemCellSkinSignature(
              listData)
        : skinKind === "barreddot"
          ? barRedDotSkinSignature(
              listData)
        : skinKind === "btn"
          ? btnSkinSignature(
              listData)
        : skinKind === "mainbtn"
          ? mainBtnSkinSignature(
              listData)
        : skinKind === "miscbtn"
          ? miscBtnSkinSignature(
              listData)
        : skinKind === "viewframe"
          ? viewFrameSkinSignature(
              listData)
        : skinKind === "commoncontrol"
          ? commonControlSkinSignature(
              listData)
        : skinKind === "rootskin"
          ? rootSkinSignature(
              listData)
        : skinKind === "euidefault"
          ? euiDefaultSkinSignature(
              listData)
        : skinKind === "createrole"
          ? createRoleSkinSignature(
              listData)
        : skinKind === "inspire"
          ? inspireSkinSignature(
              listData)
        : skinKind === "changepowerful"
          ? changePowerfulSkinSignature(
              listData)
        : skinKind === "gonggao"
          ? gonggaoSkinSignature(
              listData)
        : skinKind === "mainserverinfo"
          ? mainServerInfoSkinSignature(
              listData)
        : skinKind === "caution"
          ? cautionSkinSignature(
              listData)
        : skinKind === "guanzhi"
          ? guanzhiSkinSignature(
              listData)
        : skinKind === "zhuanzhi"
          ? zhuanzhiSkinSignature(
              listData)
        : skinKind === "shacheng"
          ? shachengSkinSignature(
              listData)
        : skinKind === "ghostauto"
          ? ghostAutoSkinSignature(
              listData)
        : skinKind === "setupdropdown"
          ? setupDropdownSkinSignature(
              listData)
        : skinKind === "teammainadd"
          ? teamMainAddSkinSignature(
              listData)
        : skinKind === "crystalidentify"
          ? crystalIdentifySkinSignature(
              listData)
        : skinKind === "growway"
          ? growWaySkinSignature(
              listData)
        : skinKind === "timing"
          ? activityTimingSkinSignature(
              listData)
        : skinKind === "magicbossinfo"
          ? magicBossInfoSkinSignature(
              listData)
        : skinKind === "shopbatchbuy"
          ? shopBatchBuySkinSignature(
              listData)
        : skinKind === "dimensionboss"
          ? dimensionBossSkinSignature(
              listData)
        : skinKind === "activitywelfare"
          ? activityWelfareSkinSignature(
              listData)
        : skinKind === "onlinerewardstips"
          ? onlineRewardsTipsSkinSignature(
              listData)
        : skinKind === "vipprivilege"
          ? vipPrivilegeSkinSignature(
              listData)
        : skinKind === "roleexchange"
          ? roleExchangeSkinSignature(
              listData)
        : skinKind === "roleequip"
          ? roleEquipSkinSignature(
              listData)
        : skinKind === "newring"
          ? newRingSkinSignature(
              listData)
        : skinKind === "halidom"
          ? halidomSkinSignature(
              listData)
        : skinKind === "ringicon"
          ? ringIconSkinSignature(
              listData)
        : skinKind === "opentreasure"
          ? openServerTreasureSkinSignature(
              listData)
        : skinKind === "opensports"
          ? openServerSportsSkinSignature(
              listData)
        : skinKind === "opengift"
          ? openServerGiftSkinSignature(
              listData)
        : skinKind === "invest"
          ? investmentSkinSignature(
              listData)
        : skinKind === "sevenday"
          ? sevenDayLoginSkinSignature(
              listData)
        : skinKind === "fubenrank"
          ? fubenRankSkinSignature(
              listData)
        : skinKind === "bagmisc"
          ? bagMiscSkinSignature(
              listData)
        : skinKind === "friendmisc"
          ? friendMiscSkinSignature(
              listData)
        : skinKind === "activitywar"
          ? activityWarSkinSignature(
              listData)
        : skinKind === "wordformula"
          ? wordFormulaSkinSignature(
              listData)
        : skinKind === "fourimages"
          ? fourImagesSkinSignature(
              listData)
        : skinKind === "rechargerequest"
          ? rechargeRequestSkinSignature(
              listData)
        : achievementDetailSkinSignature(listData)}`
        + `|${configTables ? 1 : 0}`;
    } else if (params.get("skinbuff") || params.get("skinattack")) {
      if (configPromise) await configPromise.catch(() => null);
      const ids = (params.get("skinbuff") ?? "")
        .split(",").map(Number).filter((n) => n > 0);
      const buffData = mainBottomBuffData(ids.map((id) => ({ id })),
        (id) => configTables?.buff(id) ?? null,
        { now: 0, buffCDInfo: ids.length ? { [ids[0]]: 5000 } : {} });
      const ack = new AckList();
      if (params.get("skinattack")) {
        ack.update({ recog: 1, name: "样本甲", lv: "5转84",
          guild: "样本行会", job: 1 }, { now: 0 });
        ack.update({ recog: 2, name: "样本乙", lv: "Lv80",
          guild: "", job: 2 }, { now: 0 });
        ack.select(1);
      }
      listData = { buffData, ackItems: ack.items() };
    }
    const atlases = new Map();
    const imageSizes = new Map(); // 独立图 url -> 自然尺寸
    const intrinsicOf = (resolved) => {
      if (resolved?.kind === "sheet") {
        const f = atlases.get(resolved.sheet)?.frame(resolved.frame);
        return f ? { width: f.sourceW, height: f.sourceH } : null;
      }
      return resolved?.kind === "image"
        ? imageSizes.get(resolved.url) ?? null : null;
    };
    // 按当前列表数据探一遍用到的图集, 缺的才拉 (重建时
    // 新 buff 图标可能带新图集); 主按钮换图先应用一遍,
    // 换图后用到的图集才收得全 (条件 4 项按非特殊服含入)
    const listItemsForData = (data) => !data ? null
      : skinKind === "achievement"
        ? achievementListItemsFor(data)
        : skinKind === "achievedetail"
          ? achievementDetailListItemsFor(data)
          : skinKind === "mail"
            ? mailListItemsFor(data)
            : skinKind === "friend"
              ? friendListItemsFor(data)
              : skinKind === "team"
                ? teamListItemsFor(data)
                : skinKind === "guild"
                  ? guildListItemsFor(data)
                  : skinKind === "bag"
                    ? bagListItemsFor(data)
                  : skinKind === "warehouse"
                    ? warehouseListItemsFor(data)
                  : skinKind === "shop"
                    ? shopListItemsFor(data)
                  : skinKind === "role"
                    ? roleListItemsFor(data)
                  : skinKind === "title"
                    ? titleListItemsFor(data)
                  : skinKind === "strengthen"
                    ? strengthenListItemsFor(data)
                  : skinKind === "fashion"
                    ? fashionListItemsFor(data)
                  : skinKind === "bless"
                    ? blessListItemsFor(data)
                  : skinKind === "circle"
                    ? circleListItemsFor(data)
                  : skinKind === "meridian"
                    ? meridianListItemsFor(data)
                  : skinKind === "skill"
                    ? skillListItemsFor(data)
                  : skinKind === "ghost"
                    ? ghostListItemsFor(data)
                  : skinKind === "soldiersoul"
                    ? soldierSoulListItemsFor(data)
                  : skinKind === "task"
                    ? taskListItemsFor(data)
                  : skinKind === "setting"
                    ? settingListItemsFor(data)
                  : skinKind === "chat"
                    ? chatListItemsFor(data)
                  : skinKind === "boss"
                    ? bossListItemsFor(data)
                  : skinKind === "privatedeals"
                    ? privateDealsListItemsFor(data)
                  : skinKind === "rolepet"
                    ? rolePetListItemsFor(data)
                  : skinKind === "rule"
                    ? ruleListItemsFor(data)
                  : skinKind === "tradeline"
                    ? tradeLineListItemsFor(data)
                  : skinKind === "fuben"
                    ? fubenListItemsFor(data)
                  : skinKind === "activitycopies"
                    ? activityCopiesListItemsFor(data)
                  : skinKind === "worship"
                    ? worshipListItemsFor(data)
                  : skinKind === "rank"
                    ? rankListItemsFor(data)
                  : skinKind === "flyshoes"
                    ? flyShoesListItemsFor(data)
                  : skinKind === "vip"
                    ? vipListItemsFor(data)
                  : skinKind === "cumulativeonline"
                    ? cumulativeOnlineListItemsFor(data)
                  : skinKind === "donationrank"
                    ? donationRankListItemsFor(data)
                  : skinKind === "firstcharge"
                    ? firstChargeListItemsFor(data)
                  : skinKind === "secondcharge"
                    ? secondChargeListItemsFor(data)
                  : skinKind === "onlinerewards"
                    ? onlineRewardsListItemsFor(data)
                  : skinKind === "secretland"
                    ? secretLandListItemsFor(data)
                  : skinKind === "autorevive"
                    ? autoReviveListItemsFor(data)
                  : skinKind === "mapmax"
                    ? mapMaxListItemsFor(data)
                  : skinKind === "mapmini"
                    ? mapMiniListItemsFor(data)
                  : skinKind === "call"
                    ? callListItemsFor(data)
                  : skinKind === "violent"
                    ? violentListItemsFor(data)
                  : skinKind === "bossbox"
                    ? bossBoxListItemsFor(data)
                  : skinKind === "washredname"
                    ? washRedNameListItemsFor(data)
                  : skinKind === "shabakrewards"
                    ? shabakRewardsListItemsFor(data)
                  : skinKind === "npc"
                    ? npcListItemsFor(data)
                  : skinKind === "forge"
                    ? forgeListItemsFor(
                        data)
                  : skinKind === "forgerecord"
                    ? forgeRecordListItemsFor(
                        data)
                  : skinKind === "forgerecycle"
                    ? forgeRecycleListItemsFor(
                        data)
                  : skinKind === "forgerefining"
                    ? forgeRefiningListItemsFor(
                        data)
                  : skinKind === "forgeupstar"
                    ? forgeUpStarListItemsFor(
                        data)
                  : skinKind === "forgesynthesis"
                    ? forgeSynthesisListItemsFor(
                        data)
                  : skinKind === "forgewin"
                    ? forgeWinListItemsFor(
                        data)
                  : skinKind === "baptismwin"
                    ? baptismWinListItemsFor(
                        data)
                  : skinKind === "recyclewin"
                    ? recycleWinListItemsFor(
                        data)
                  : skinKind === "tipsskilldesc"
                    ? tipsSkillDescListItemsFor(
                        data)
                  : skinKind === "tipsmoney"
                    ? tipsMoneyListItemsFor(
                        data)
                  : skinKind === "tipsbuff"
                    ? tipsBuffListItemsFor(
                        data)
                  : skinKind === "tipsdrop"
                    ? tipsDropListItemsFor(
                        data)
                  : skinKind === "tipslookrewards"
                    ? tipsLookRewardsListItemsFor(
                        data)
                  : skinKind === "tipssoldiersoul"
                    ? tipsSoldierSoulListItemsFor(
                        data)
                  : skinKind === "tipsactor"
                    ? tipsActorListItemsFor(
                        data)
                  : skinKind === "tipsbossrefresh"
                    ? tipsBossRefreshListItemsFor(
                        data)
                  : skinKind === "tipsuseitem"
                    ? tipsUseItemListItemsFor(
                        data)
                  : skinKind === "tipsuseitem2"
                    ? tipsUseItem2ListItemsFor(
                        data)
                  : skinKind === "tipsgoodequip"
                    ? tipsGoodEquipListItemsFor(
                        data)
                  : skinKind === "tipsequipfashion"
                    ? tipsEquipFashionListItemsFor(
                        data)
                  : skinKind === "tipsinsuffresources"
                    ? tipsInsuffResourcesListItemsFor(
                        data)
                  : skinKind === "tipsequipcontrast"
                    ? tipsEquipContrastListItemsFor(
                        data)
                  : skinKind === "tipsstarlevel"
                    ? tipsStarLevelListItemsFor(
                        data)
                  : skinKind === "tipsattritem"
                    ? tipsAttrItemListItemsFor(
                        data)
                  : skinKind === "tipsequip"
                    ? tipsEquipListItemsFor(
                        data)
                  : skinKind === "getprops"
                    ? getPropsListItemsFor(
                        data)
                  : skinKind === "gaimitem"
                    ? gaimItemListItemsFor(
                        data)
                  : skinKind === "giftselect"
                    ? giftSelectListItemsFor(
                        data)
                  : skinKind === "giftshow"
                    ? giftShowListItemsFor(
                        data)
                  : skinKind === "commondialog"
                    ? commonDialogListItemsFor(
                        data)
                  : skinKind === "commontarbtn"
                    ? commonTarBtnListItemsFor(
                        data)
                  : skinKind === "circletips"
                    ? circleTipsListItemsFor(
                        data)
                  : skinKind === "commonview"
                    ? commonViewListItemsFor(
                        data)
                  : skinKind === "versionupdate"
                    ? versionUpdateListItemsFor(
                        data)
                  : skinKind === "activitycommon"
                    ? activityCommonListItemsFor(
                        data)
                  : skinKind === "itemcell"
                    ? itemCellListItemsFor(
                        data)
                  : skinKind === "barreddot"
                    ? barRedDotListItemsFor(
                        data)
                  : skinKind === "btn"
                    ? btnListItemsFor(
                        data)
                  : skinKind === "mainbtn"
                    ? mainBtnListItemsFor(
                        data)
                  : skinKind === "miscbtn"
                    ? miscBtnListItemsFor(
                        data)
                  : skinKind === "viewframe"
                    ? viewFrameListItemsFor(
                        data)
                  : skinKind === "commoncontrol"
                    ? commonControlListItemsFor(
                        data)
                  : skinKind === "rootskin"
                    ? rootListItemsFor(
                        data)
                  : skinKind === "euidefault"
                    ? euiDefaultListItemsFor(
                        data)
                  : skinKind === "createrole"
                    ? createRoleListItemsFor(
                        data)
                  : skinKind === "inspire"
                    ? inspireListItemsFor(
                        data)
                  : skinKind === "changepowerful"
                    ? changePowerfulListItemsFor(
                        data)
                  : skinKind === "gonggao"
                    ? gonggaoListItemsFor(
                        data)
                  : skinKind === "mainserverinfo"
                    ? mainServerInfoListItemsFor(
                        data)
                  : skinKind === "caution"
                    ? cautionListItemsFor(
                        data)
                  : skinKind === "guanzhi"
                    ? guanzhiListItemsFor(
                        data)
                  : skinKind === "zhuanzhi"
                    ? zhuanzhiListItemsFor(
                        data)
                  : skinKind === "shacheng"
                    ? shachengListItemsFor(
                        data)
                  : skinKind === "ghostauto"
                    ? ghostAutoListItemsFor(
                        data)
                  : skinKind === "setupdropdown"
                    ? setupDropdownListItemsFor(
                        data)
                  : skinKind === "teammainadd"
                    ? teamMainAddListItemsFor(
                        data)
                  : skinKind === "crystalidentify"
                    ? crystalIdentifyListItemsFor(
                        data)
                  : skinKind === "growway"
                    ? growWayListItemsFor(
                        data)
                  : skinKind === "timing"
                    ? activityTimingListItemsFor(
                        data)
                  : skinKind === "magicbossinfo"
                    ? magicBossInfoListItemsFor(
                        data)
                  : skinKind === "shopbatchbuy"
                    ? shopBatchBuyListItemsFor(
                        data)
                  : skinKind === "dimensionboss"
                    ? dimensionBossListItemsFor(
                        data)
                  : skinKind === "activitywelfare"
                    ? activityWelfareListItemsFor(
                        data)
                  : skinKind === "onlinerewardstips"
                    ? onlineRewardsTipsListItemsFor(
                        data)
                  : skinKind === "vipprivilege"
                    ? vipPrivilegeListItemsFor(
                        data)
                  : skinKind === "roleexchange"
                    ? roleExchangeListItemsFor(
                        data)
                  : skinKind === "roleequip"
                    ? roleEquipListItemsFor(
                        data)
                  : skinKind === "newring"
                    ? newRingListItemsFor(
                        data)
                  : skinKind === "halidom"
                    ? halidomListItemsFor(
                        data)
                  : skinKind === "ringicon"
                    ? ringIconListItemsFor(
                        data)
                  : skinKind === "opentreasure"
                    ? openServerTreasureListItemsFor(
                        data)
                  : skinKind === "opensports"
                    ? openServerSportsListItemsFor(
                        data)
                  : skinKind === "opengift"
                    ? openServerGiftListItemsFor(
                        data)
                  : skinKind === "invest"
                    ? investmentListItemsFor(
                        data)
                  : skinKind === "sevenday"
                    ? sevenDayLoginListItemsFor(
                        data)
                  : skinKind === "fubenrank"
                    ? fubenRankListItemsFor(
                        data)
                  : skinKind === "bagmisc"
                    ? bagMiscListItemsFor(
                        data)
                  : skinKind === "friendmisc"
                    ? friendMiscListItemsFor(
                        data)
                  : skinKind === "activitywar"
                    ? activityWarListItemsFor(
                        data)
                  : skinKind === "wordformula"
                    ? wordFormulaListItemsFor(
                        data)
                  : skinKind === "fourimages"
                    ? fourImagesListItemsFor(
                        data)
                  : skinKind === "rechargerequest"
                    ? rechargeRequestListItemsFor(
                        data)
                  : skinKind === "recharge"
                    ? rechargeListItemsFor(data)
            : mainBottomListItemsFor(data);
    const applyData = (list, data) => !data ? null
      : skinKind === "achievement"
        ? applyAchievementSkinData(list, data, { resIndex })
        : skinKind === "achievedetail"
          ? applyAchievementDetailSkinData(list, data)
          : skinKind === "mail"
            ? applyMailSkinData(list, data, { resIndex })
            : skinKind === "friend"
              ? applyFriendSkinData(list, data, { resIndex })
              : skinKind === "team"
                ? applyTeamSkinData(list, data, { resIndex })
                : skinKind === "guild"
                  ? applyGuildSkinData(list, data, { resIndex })
                  : skinKind === "bag"
                    ? applyBagSkinData(list, data, { resIndex })
                  : skinKind === "warehouse"
                    ? applyWarehouseSkinData(list, data,
                        { resIndex })
                  : skinKind === "shop"
                    ? applyShopSkinData(list, data,
                        { resIndex })
                  : skinKind === "role"
                    ? applyRoleSkinData(list, data,
                        { resIndex })
                  : skinKind === "title"
                    ? applyTitleSkinData(list, data,
                        { resIndex })
                  : skinKind === "strengthen"
                    ? applyStrengthenSkinData(list, data,
                        { resIndex })
                  : skinKind === "fashion"
                    ? applyFashionSkinData(list, data,
                        { resIndex })
                  : skinKind === "bless"
                    ? applyBlessSkinData(list, data,
                        { resIndex })
                  : skinKind === "circle"
                    ? applyCircleSkinData(list, data,
                        { resIndex })
                  : skinKind === "meridian"
                    ? applyMeridianSkinData(list, data,
                        { resIndex })
                  : skinKind === "skill"
                    ? applySkillSkinData(list, data,
                        { resIndex })
                  : skinKind === "ghost"
                    ? applyGhostSkinData(list, data,
                        { resIndex })
                  : skinKind === "soldiersoul"
                    ? applySoldierSoulSkinData(list,
                        data, { resIndex,
                          subList: data.viewSkinClass
                            && skinFor?.(
                              data.viewSkinClass)
                            ? buildDrawList(
                                skinFor(
                                  data.viewSkinClass),
                                { resIndex, skinFor,
                                  measureText,
                                  listItemsFor:
                                    listItemsForData(
                                      data),
                                  intrinsicFor:
                                    (node, resolved) =>
                                      intrinsicOf(
                                        resolved) })
                            : null })
                  : skinKind === "task"
                    ? applyTaskSkinData(list, data,
                        { resIndex })
                  : skinKind === "setting"
                    ? applySettingSkinData(list,
                        data, { resIndex,
                          subList: data.viewSkinClass
                            && skinFor?.(
                              data.viewSkinClass)
                            ? buildDrawList(
                                skinFor(
                                  data.viewSkinClass),
                                { resIndex, skinFor,
                                  measureText,
                                  listItemsFor:
                                    listItemsForData(
                                      data),
                                  intrinsicFor:
                                    (node, resolved) =>
                                      intrinsicOf(
                                        resolved) })
                            : null })
                  : skinKind === "chat"
                    ? applyChatSkinData(list, data,
                        { resIndex })
                  : skinKind === "boss"
                    ? applyBossSkinData(list, data,
                        { resIndex })
                  : skinKind === "privatedeals"
                    ? applyPrivateDealsSkinData(
                        list, data, { resIndex })
                  : skinKind === "rolepet"
                    ? applyRolePetSkinData(
                        list, data, { resIndex })
                  : skinKind === "rule"
                    ? applyRuleSkinData(list, data)
                  : skinKind === "tradeline"
                    ? applyTradeLineSkinData(list,
                        data, { resIndex,
                          subList: data.viewSkinClass
                            && skinFor?.(
                              data.viewSkinClass)
                            ? buildDrawList(
                                skinFor(
                                  data.viewSkinClass),
                                { resIndex, skinFor,
                                  measureText,
                                  listItemsFor:
                                    listItemsForData(
                                      data),
                                  intrinsicFor:
                                    (node, resolved) =>
                                      intrinsicOf(
                                        resolved) })
                            : null })
                  : skinKind === "fuben"
                    ? applyFubenSkinData(list,
                        data, { resIndex })
                  : skinKind === "activitycopies"
                    ? applyActivityCopiesSkinData(
                        list, data, { resIndex })
                  : skinKind === "worship"
                    ? applyWorshipSkinData(
                        list, data, { resIndex })
                  : skinKind === "rank"
                    ? applyRankSkinData(
                        list, data, { resIndex })
                  : skinKind === "flyshoes"
                    ? applyFlyShoesSkinData(
                        list, data, { resIndex })
                  : skinKind === "vip"
                    ? (params.get("skintab")
                        === "2"
                      ? applyVipGaimSkinData(
                          list, data,
                          { resIndex })
                      : applyVipSkinData(
                          list, data,
                          { resIndex }))
                  : skinKind === "cumulativeonline"
                    ? applyCumulativeOnlineSkinData(
                        list, data, { resIndex })
                  : skinKind === "donationrank"
                    ? applyDonationRankSkinData(
                        list, data, { resIndex })
                  : skinKind === "firstcharge"
                    ? applyFirstChargeSkinData(
                        list, data, { resIndex })
                  : skinKind === "secondcharge"
                    ? applySecondChargeSkinData(
                        list, data, { resIndex })
                  : skinKind === "onlinerewards"
                    ? applyOnlineRewardsSkinData(
                        list, data, { resIndex })
                  : skinKind === "secretland"
                    ? applySecretLandSkinData(
                        list, data, { resIndex })
                  : skinKind === "autorevive"
                    ? applyAutoReviveSkinData(
                        list, data, { resIndex })
                  : skinKind === "mapmax"
                    ? applyMapMaxSkinData(
                        list, data, { resIndex })
                  : skinKind === "mapmini"
                    ? applyMapMiniSkinData(
                        list, data, { resIndex })
                  : skinKind === "call"
                    ? applyCallSkinData(
                        list, data, { resIndex })
                  : skinKind === "violent"
                    ? applyViolentSkinData(
                        list, data, { resIndex })
                  : skinKind === "bossbox"
                    ? applyBossBoxSkinData(
                        list, data, { resIndex })
                  : skinKind === "washredname"
                    ? applyWashRedNameSkinData(
                        list, data, { resIndex })
                  : skinKind === "shabakrewards"
                    ? applyShabakRewardsSkinData(
                        list, data, { resIndex })
                  : skinKind === "npc"
                    ? applyNpcSkinData(
                        list, data, { resIndex })
                  : skinKind === "forge"
                    ? applyForgeSkinData(
                        list, data, { resIndex })
                  : skinKind === "forgerecord"
                    ? applyForgeRecordSkinData(
                        list, data, { resIndex })
                  : skinKind === "forgerecycle"
                    ? applyForgeRecycleSkinData(
                        list, data, { resIndex })
                  : skinKind === "forgerefining"
                    ? applyForgeRefiningSkinData(
                        list, data, { resIndex })
                  : skinKind === "forgeupstar"
                    ? applyForgeUpStarSkinData(
                        list, data, { resIndex })
                  : skinKind === "forgesynthesis"
                    ? applyForgeSynthesisSkinData(
                        list, data, { resIndex })
                  : skinKind === "forgewin"
                    ? applyForgeWinSkinData(
                        list, data, { resIndex,
                          subList: data.viewSkinClass
                            && skinFor?.(
                              data.viewSkinClass)
                            ? buildDrawList(
                                skinFor(
                                  data.viewSkinClass),
                                { resIndex, skinFor,
                                  measureText,
                                  listItemsFor:
                                    listItemsForData(
                                      data),
                                  intrinsicFor:
                                    (node, resolved) =>
                                      intrinsicOf(
                                        resolved) })
                            : null })
                  : skinKind === "baptismwin"
                    ? applyBaptismWinSkinData(
                        list, data, { resIndex,
                          subList: data.viewSkinClass
                            && skinFor?.(
                              data.viewSkinClass)
                            ? buildDrawList(
                                skinFor(
                                  data.viewSkinClass),
                                { resIndex, skinFor,
                                  measureText,
                                  listItemsFor:
                                    listItemsForData(
                                      data),
                                  intrinsicFor:
                                    (node, resolved) =>
                                      intrinsicOf(
                                        resolved) })
                            : null })
                  : skinKind === "tipsskilldesc"
                    ? applyTipsSkillDescSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsmoney"
                    ? applyTipsMoneySkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsbuff"
                    ? applyTipsBuffSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsdrop"
                    ? applyTipsDropSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipslookrewards"
                    ? applyTipsLookRewardsSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipssoldiersoul"
                    ? applyTipsSoldierSoulSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsactor"
                    ? applyTipsActorSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsbossrefresh"
                    ? applyTipsBossRefreshSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsuseitem"
                    ? applyTipsUseItemSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsuseitem2"
                    ? applyTipsUseItem2SkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsgoodequip"
                    ? applyTipsGoodEquipSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsequipfashion"
                    ? applyTipsEquipFashionSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsinsuffresources"
                    ? applyTipsInsuffResourcesSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsequipcontrast"
                    ? applyTipsEquipContrastSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsstarlevel"
                    ? applyTipsStarLevelSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsattritem"
                    ? applyTipsAttrItemSkinData(
                        list, data, { resIndex })
                  : skinKind === "tipsequip"
                    ? applyTipsEquipSkinData(
                        list, data, { resIndex })
                  : skinKind === "getprops"
                    ? applyGetPropsSkinData(
                        list, data, { resIndex })
                  : skinKind === "gaimitem"
                    ? applyGaimItemSkinData(
                        list, data, { resIndex })
                  : skinKind === "giftselect"
                    ? applyGiftSelectSkinData(
                        list, data, { resIndex })
                  : skinKind === "giftshow"
                    ? applyGiftShowSkinData(
                        list, data, { resIndex })
                  : skinKind === "commondialog"
                    ? applyCommonDialogSkinData(
                        list, data, { resIndex })
                  : skinKind === "commontarbtn"
                    ? applyCommonTarBtnSkinData(
                        list, data, { resIndex })
                  : skinKind === "circletips"
                    ? applyCircleTipsSkinData(
                        list, data, { resIndex })
                  : skinKind === "commonview"
                    ? applyCommonViewSkinData(
                        list, data, { resIndex })
                  : skinKind === "versionupdate"
                    ? applyVersionUpdateSkinData(
                        list, data, { resIndex })
                  : skinKind === "activitycommon"
                    ? applyActivityCommonSkinData(
                        list, data, { resIndex })
                  : skinKind === "itemcell"
                    ? applyItemCellSkinData(
                        list, data, { resIndex })
                  : skinKind === "barreddot"
                    ? applyBarRedDotSkinData(
                        list, data, { resIndex })
                  : skinKind === "btn"
                    ? applyBtnSkinData(
                        list, data, { resIndex })
                  : skinKind === "mainbtn"
                    ? applyMainBtnSkinData(
                        list, data, { resIndex })
                  : skinKind === "miscbtn"
                    ? applyMiscBtnSkinData(
                        list, data, { resIndex })
                  : skinKind === "viewframe"
                    ? applyViewFrameSkinData(
                        list, data, { resIndex })
                  : skinKind === "commoncontrol"
                    ? applyCommonControlSkinData(
                        list, data, { resIndex })
                  : skinKind === "rootskin"
                    ? applyRootSkinData(
                        list, data, { resIndex })
                  : skinKind === "euidefault"
                    ? applyEuiDefaultSkinData(
                        list, data, { resIndex })
                  : skinKind === "createrole"
                    ? applyCreateRoleSkinData(
                        list, data, { resIndex })
                  : skinKind === "inspire"
                    ? applyInspireSkinData(
                        list, data, { resIndex })
                  : skinKind === "changepowerful"
                    ? applyChangePowerfulSkinData(
                        list, data, { resIndex })
                  : skinKind === "gonggao"
                    ? applyGonggaoSkinData(
                        list, data, { resIndex })
                  : skinKind === "mainserverinfo"
                    ? applyMainServerInfoSkinData(
                        list, data, { resIndex })
                  : skinKind === "caution"
                    ? applyCautionSkinData(
                        list, data, { resIndex })
                  : skinKind === "guanzhi"
                    ? applyGuanzhiSkinData(
                        list, data, { resIndex })
                  : skinKind === "zhuanzhi"
                    ? applyZhuanzhiSkinData(
                        list, data, { resIndex })
                  : skinKind === "shacheng"
                    ? applyShachengSkinData(
                        list, data, { resIndex })
                  : skinKind === "ghostauto"
                    ? applyGhostAutoSkinData(
                        list, data, { resIndex })
                  : skinKind === "setupdropdown"
                    ? applySetupDropdownSkinData(
                        list, data, { resIndex })
                  : skinKind === "teammainadd"
                    ? applyTeamMainAddSkinData(
                        list, data, { resIndex })
                  : skinKind === "crystalidentify"
                    ? applyCrystalIdentifySkinData(
                        list, data, { resIndex })
                  : skinKind === "growway"
                    ? applyGrowWaySkinData(
                        list, data, { resIndex })
                  : skinKind === "timing"
                    ? applyActivityTimingSkinData(
                        list, data, { resIndex })
                  : skinKind === "magicbossinfo"
                    ? applyMagicBossInfoSkinData(
                        list, data, { resIndex })
                  : skinKind === "shopbatchbuy"
                    ? applyShopBatchBuySkinData(
                        list, data, { resIndex })
                  : skinKind === "dimensionboss"
                    ? applyDimensionBossSkinData(
                        list, data, { resIndex })
                  : skinKind === "activitywelfare"
                    ? applyActivityWelfareSkinData(
                        list, data, { resIndex })
                  : skinKind === "onlinerewardstips"
                    ? applyOnlineRewardsTipsSkinData(
                        list, data, { resIndex })
                  : skinKind === "vipprivilege"
                    ? applyVipPrivilegeSkinData(
                        list, data, { resIndex })
                  : skinKind === "roleexchange"
                    ? applyRoleExchangeSkinData(
                        list, data, { resIndex })
                  : skinKind === "roleequip"
                    ? applyRoleEquipSkinData(
                        list, data, { resIndex })
                  : skinKind === "newring"
                    ? applyNewRingSkinData(
                        list, data, { resIndex })
                  : skinKind === "halidom"
                    ? applyHalidomSkinData(
                        list, data, { resIndex })
                  : skinKind === "ringicon"
                    ? applyRingIconSkinData(
                        list, data, { resIndex })
                  : skinKind === "opentreasure"
                    ? applyOpenServerTreasureSkinData(
                        list, data, { resIndex })
                  : skinKind === "opensports"
                    ? applyOpenServerSportsSkinData(
                        list, data, { resIndex })
                  : skinKind === "opengift"
                    ? applyOpenServerGiftSkinData(
                        list, data, { resIndex })
                  : skinKind === "invest"
                    ? applyInvestmentSkinData(
                        list, data, { resIndex })
                  : skinKind === "sevenday"
                    ? applySevenDayLoginSkinData(
                        list, data, { resIndex })
                  : skinKind === "fubenrank"
                    ? applyFubenRankSkinData(
                        list, data, { resIndex })
                  : skinKind === "bagmisc"
                    ? applyBagMiscSkinData(
                        list, data, { resIndex })
                  : skinKind === "friendmisc"
                    ? applyFriendMiscSkinData(
                        list, data, { resIndex })
                  : skinKind === "activitywar"
                    ? applyActivityWarSkinData(
                        list, data, { resIndex })
                  : skinKind === "wordformula"
                    ? applyWordFormulaSkinData(
                        list, data, { resIndex })
                  : skinKind === "fourimages"
                    ? applyFourImagesSkinData(
                        list, data, { resIndex })
                  : skinKind === "recyclewin"
                    ? applyRecycleWinSkinData(
                        list, data, { resIndex,
                          subLists: {
                            recycle:
                              skinFor?.(
                                data.viewSkinClasses[0])
                              ? buildDrawList(
                                  skinFor(
                                    data.viewSkinClasses[0]),
                                  { resIndex, skinFor,
                                    measureText,
                                    listItemsFor:
                                      listItemsForData(
                                        data),
                                    intrinsicFor:
                                      (node, resolved) =>
                                        intrinsicOf(
                                          resolved) })
                              : null,
                            synthesis:
                              skinFor?.(
                                data.viewSkinClasses[1])
                              ? buildDrawList(
                                  skinFor(
                                    data.viewSkinClasses[1]),
                                  { resIndex, skinFor,
                                    measureText,
                                    listItemsFor:
                                      listItemsForData(
                                        data),
                                    intrinsicFor:
                                      (node, resolved) =>
                                        intrinsicOf(
                                          resolved) })
                              : null } })
                  : skinKind === "rechargerequest"
                    ? applyRechargeRequestSkinData(
                        list, data, { resIndex })
                  : skinKind === "recharge"
                    ? applyRechargeSkinData(
                        list, data, { resIndex })
            : applyMainBottomListData(list, { ...data, resIndex });
    const ensureAtlases = async (data) => {
      const probe = buildDrawList(skin,
        { resIndex, skinFor, measureText,
          state: data?.drawState ?? undefined,
          listItemsFor: listItemsForData(data) });
      applyData(probe, data);
      if (skinKind === "mainbottom") {
        applyMainBottomButtonIcons(probe, { resIndex });
      }
      const sheetsNeeded = new Map();
      for (const item of probe.items) {
        const r = item.image?.resolved;
        if (r?.kind === "sheet" && !atlases.has(r.sheet)) {
          sheetsNeeded.set(r.sheet, r.url);
        }
      }
      // 独立图片 (kind=image) 预载自然尺寸作 intrinsic
      // (如 ViewBgWin7 背景撑根 Group 定标题居中)
      const imagesNeeded = new Map();
      for (const item of probe.items) {
        const r = item.image?.resolved;
        if (r?.kind === "image" && !imageSizes.has(r.url)) {
          imagesNeeded.set(r.url, r.url);
        }
      }
      await Promise.all([...imagesNeeded.keys()].map(async (url) => {
        const size = await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(
            { width: img.naturalWidth, height: img.naturalHeight });
          img.onerror = () => resolve(null);
          img.src = assetUrl(`resource_Publish/${url}`);
        });
        imageSizes.set(url, size);
      }));
      await Promise.all([...sheetsNeeded].map(async ([sheet, url]) => {
        const jsonUrl = assetUrl(`resource_Publish/${url}`);
        const res = await fetch(jsonUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
        const sheetJson = await res.json();
        const imageUrl = new URL(sheetJson.file, jsonUrl).href;
        const imageSize = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(
            { w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => reject(new Error(`图集图片加载失败 ${sheet}`));
          img.src = imageUrl;
        });
        atlases.set(sheet, new IconAtlas(sheetJson, { imageUrl, imageSize }));
      }));
    };
    const overlay = document.createElement("div");
    overlay.id = "skinoverlay";
    const stage = document.createElement("div");
    stage.className = "skinstage";
    overlay.appendChild(stage);
    document.body.appendChild(overlay);
    const renderOverlay = (data) => {
      const list = buildDrawList(skin, {
        resIndex,
        skinFor,
        measureText,
        state: data?.drawState ?? undefined,
        listItemsFor: listItemsForData(data),
      intrinsicFor: (node, resolved) => intrinsicOf(resolved),
      });
      const listDataStats = applyData(list, data);
      // 赋值改文本后重测 Label (自动宽高改矩形, 同旧 Egret)
      const labelRemeasure = data
        ? remeasureAssignedLabels(list, { measureText }) : null;
      // 赋值换图后 Image 重测 (附件 icon 等自动尺寸)
      const imageRemeasure = data
        ? remeasureAssignedImages(list, {
            intrinsicFor: (source, resolved) =>
              intrinsicOf(resolved),
          }) : null;
      const buttonIcons = skinKind === "mainbottom"
        ? applyMainBottomButtonIcons(list, {
      resIndex,
      intrinsicFor: (source, resolved) => intrinsicOf(resolved),
        }) : null;
      stage.style.width = `${list.design.width}px`;
      stage.style.height = `${list.design.height}px`;
      stage.replaceChildren();
      const place = (el, rect) => {
      el.style.left = `${rect.x}px`;
      el.style.top = `${rect.y}px`;
      el.style.width = `${rect.width}px`;
      el.style.height = `${rect.height}px`;
      };
      let rendered = 0;
      let scale9Rendered = 0, scale9Fallback = 0, scale9Stretched = 0;
      let clipRendered = 0, clipSkipped = 0;
      // Scroller clip: 返回 false=完全在 viewport 外跳过渲染
      const applyClip = (el, item) => {
      const c = clipCssFor(item);
      if (!c) return true;
      if (c.fullyClipped) { clipSkipped++; return false; }
      el.style.clipPath = c.css;
      clipRendered++;
      return true;
      };
      for (const item of list.items) {
      if (!item.renderable || !item.effectiveVisible) continue;
      const { rect } = item;
      if (item.tag === "Image" && item.image?.resolved
          && rect.width > 0 && rect.height > 0) {
        const r = item.image.resolved;
        const el = document.createElement("div");
        el.className = "skinimg";
        el.title = item.path;
        place(el, rect);
        if (r.kind === "sheet") {
          const atlas = atlases.get(r.sheet);
          const grid = item.image.scale9Grid;
          const cut = grid?.valid
            ? atlas?.cssScale9Layers(r.frame, rect.width, rect.height, grid)
            : null;
          if (cut) {
            // 九切片: 每片一个子元素 (CSS 背景无法裁到子矩形)
            for (const sl of cut.layers) {
              const sub = document.createElement("div");
              sub.className = "skinimg";
              sub.style.left = `${sl.dx}px`;
              sub.style.top = `${sl.dy}px`;
              sub.style.width = `${sl.dw}px`;
              sub.style.height = `${sl.dh}px`;
              sub.style.backgroundImage = sl.image;
              sub.style.backgroundSize = sl.size;
              sub.style.backgroundPosition = sl.position;
              el.appendChild(sub);
            }
            if (cut.fallback) scale9Fallback++;
            else scale9Rendered++;
          } else {
            const layer = atlas
              ?.cssLayerRect(r.frame, rect.width, rect.height);
            if (!layer) continue;
            el.style.backgroundImage = layer.image;
            el.style.backgroundSize = layer.size;
            el.style.backgroundPosition = layer.position;
            if (grid) scale9Stretched++;
          }
        } else {
          if (item.image.scale9Grid) scale9Stretched++;
          el.style.backgroundImage =
            `url('${assetUrl(`resource_Publish/${r.url}`).replace(/'/g, "%27")}')`;
          el.style.backgroundSize = "100% 100%";
        }
        if (item.transform.alpha !== null) el.style.opacity = item.transform.alpha;
        if (item.runtimeData?.gray) el.style.filter = "grayscale(1)";
        if (!applyClip(el, item)) continue;
        stage.appendChild(el);
        rendered++;
      } else if (item.tag === "Rect"
          && rect.width > 0 && rect.height > 0) {
        const el = document.createElement("div");
        el.className = "skinimg";
        el.title = item.path;
        place(el, rect);
        const fill = (item.attrs.fillColor ?? "0x000000")
          .replace(/^0x/i, "#");
        el.style.background = fill;
        el.style.opacity = item.attrs.fillAlpha ?? 1;
        if (!applyClip(el, item)) continue;
        stage.appendChild(el);
        rendered++;
      } else if (item.tag === "Label" && item.label.text
          && !item.bindings.length) {
        const el = document.createElement("div");
        el.className = "skinlabel";
        el.title = item.path;
        el.textContent = item.label.text;
        el.style.left = `${rect.x}px`;
        el.style.top = `${rect.y}px`;
        if (rect.width > 0) el.style.width = `${rect.width}px`;
        if (rect.height > 0) el.style.height = `${rect.height}px`;
        el.style.fontSize = `${item.label.size}px`;
        el.style.fontFamily = item.label.fontFamily;
        // 行高=size+lineSpacing (旧 TextField 行距口径)
        el.style.lineHeight = `${item.label.size + item.label.lineSpacing}px`;
        el.style.whiteSpace = item.label.wordWrap ? "pre-wrap" : "pre";
        if (item.label.textColor) {
          el.style.color = item.label.textColor.replace(/^0x/i, "#");
        }
        if (item.label.bold) el.style.fontWeight = "bold";
        if (item.label.italic) el.style.fontStyle = "italic";
        if (item.label.textAlign) el.style.textAlign = item.label.textAlign;
        if (item.label.verticalAlign === "middle"
            || item.label.verticalAlign === "bottom") {
          el.style.display = "flex";
          el.style.flexDirection = "column";
          el.style.justifyContent = item.label.verticalAlign === "middle"
            ? "center" : "flex-end";
        }
        if (!applyClip(el, item)) continue;
        stage.appendChild(el);
        rendered++;
      } else if (item.button?.label && rect.width > 0 && rect.height > 0) {
        const el = document.createElement("div");
        el.className = "skinlabel skinbtnlabel";
        el.title = item.path;
        el.textContent = item.button.label;
        place(el, rect);
        if (!applyClip(el, item)) continue;
        stage.appendChild(el);
        rendered++;
      } else if (item.button?.skinName
          && item.skinRef?.status !== "expanded" && item.sizeKnown
          && rect.width > 0 && rect.height > 0) {
        const el = document.createElement("div");
        el.className = "skinref";
        el.title = `${item.path} skinName=${item.button.skinName}`
          + ` (${item.skinRef?.status ?? "未展开"})`;
        place(el, rect);
        if (!applyClip(el, item)) continue;
        stage.appendChild(el);
      }
      }
      const fit = () => {
      const f = fitScale(list.design,
        { width: innerWidth, height: innerHeight });
      stage.style.transform =
        `translate(${f.offsetX}px, ${f.offsetY}px) scale(${f.scale})`;
      };
      fit();
      if (!stage.dataset.fitBound) {
        stage.dataset.fitBound = "1";
        addEventListener("resize", () => {
          const f = fitScale(list.design,
            { width: innerWidth, height: innerHeight });
          stage.style.transform =
            `translate(${f.offsetX}px, ${f.offsetY}px) scale(${f.scale})`;
        });
      }
      const s = summarizeDrawList(list);
      skinInfo = { enabled: true, kind: skinKind, loaded: true, rendered,
      labelRemeasure, imageRemeasure,
      clip: { rendered: clipRendered, skipped: clipSkipped },
      scale9: { rendered: scale9Rendered, fallback: scale9Fallback,
        stretched: scale9Stretched },
      design: list.design, summary: s, skinIndex: skinIndexInfo,
      listData: listDataStats, rebuilds: skinLive.rebuilds,
      buttonIcons: buttonIcons ? { applied: buttonIcons.applied,
        buttons: buttonIcons.buttons, labApplied: buttonIcons.labApplied,
        sourceHit: buttonIcons.sourceHit,
        sourceMissing: buttonIcons.sourceMissing,
        hostMissing: buttonIcons.hostMissing,
        iconDisplayMissing: buttonIcons.iconDisplayMissing } : null };
      skinNotice = `皮肤覆盖层 ${skinKind === "achievement"
        ? "Achievement" : skinKind === "achievedetail"
          ? "AchievementDetail" : skinKind === "mail"
            ? "Mail" : skinKind === "friend"
              ? "Friend" : skinKind === "team"
                ? "Team" : skinKind === "guild"
                  ? "Guild" : skinKind === "bag"
                    ? "Bag" : skinKind === "warehouse"
                      ? "Warehouse" : skinKind === "shop"
                      ? "Shop" : skinKind === "role"
                      ? "Role" : skinKind === "title"
                      ? "Title" : skinKind === "strengthen"
                      ? "Strengthen" : skinKind === "fashion"
                      ? "Fashion" : skinKind === "bless"
                      ? "Bless" : skinKind === "circle"
                      ? "Circle" : skinKind === "meridian"
                      ? "Meridian" : skinKind === "skill"
                      ? "Skill" : skinKind === "ghost"
                      ? "Ghost"
                      : skinKind === "soldiersoul"
                      ? "SoldierSoul"
                      : skinKind === "task"
                      ? "Task"
                      : skinKind === "setting"
                      ? "Setting"
                      : skinKind === "chat"
                      ? "Chat"
                      : skinKind === "boss"
                      ? "Boss"
                      : skinKind === "privatedeals"
                      ? "PrivateDeals"
                      : skinKind === "rolepet"
                      ? "RolePet"
                      : skinKind === "rule"
                      ? "Rule"
                      : skinKind === "tradeline"
                      ? "TradeLine"
                      : skinKind === "fuben"
                      ? "Fuben"
                      : skinKind === "activitycopies"
                      ? "ActivityCopies"
                      : skinKind === "worship"
                      ? "Worship"
                      : skinKind === "rank"
                      ? "Rank"
                      : skinKind === "flyshoes"
                      ? "FlyShoes"
                      : skinKind === "vip"
                      ? "Vip"
                      : skinKind === "cumulativeonline"
                      ? "CumulativeOnline"
                      : skinKind === "donationrank"
                      ? "DonationRank"
                      : skinKind === "firstcharge"
                      ? "FirstCharge"
                      : skinKind === "secondcharge"
                      ? "SecondCharge"
                      : skinKind === "onlinerewards"
                      ? "OnlineRewards"
                      : skinKind === "secretland"
                      ? "SecretLand"
                      : skinKind === "autorevive"
                      ? "AutoRevive"
                      : skinKind === "mapmax"
                      ? "MapMax"
                      : skinKind === "mapmini"
                      ? "MapMini"
                      : skinKind === "call"
                      ? "Call"
                      : skinKind === "violent"
                      ? "Violent"
                      : skinKind === "bossbox"
                      ? "BossBox"
                      : skinKind === "washredname"
                      ? "WashRedName"
                      : skinKind === "shabakrewards"
                      ? "ShabakRewards"
                      : skinKind === "npc"
                      ? "Npc"
                      : skinKind === "forge"
                      ? "Forge"
                      : skinKind === "forgerecord"
                      ? "ForgeRecord"
                      : skinKind === "forgerecycle"
                      ? "ForgeRecycle"
                      : skinKind === "forgerefining"
                      ? "ForgeRefining"
                      : skinKind === "forgeupstar"
                      ? "ForgeUpStar"
                      : skinKind === "forgesynthesis"
                      ? "ForgeSynthesis"
                      : skinKind === "forgewin"
                      ? "ForgeWin"
                      : skinKind === "baptismwin"
                      ? "BaptismWin"
                      : skinKind === "recyclewin"
                      ? "RecycleWin"
                      : skinKind === "tipsskilldesc"
                      ? "TipsSkillDesc"
                      : skinKind === "tipsmoney"
                      ? "TipsMoney"
                      : skinKind === "tipsbuff"
                      ? "TipsBuff"
                      : skinKind === "tipsdrop"
                      ? "TipsDrop"
                      : skinKind === "tipslookrewards"
                      ? "TipsLookRewards"
                      : skinKind === "tipssoldiersoul"
                      ? "TipsSoldierSoul"
                      : skinKind === "tipsactor"
                      ? "TipsActor"
                      : skinKind === "tipsbossrefresh"
                      ? "TipsBossRefresh"
                      : skinKind === "tipsuseitem"
                      ? "TipsUseItem"
                      : skinKind === "tipsuseitem2"
                      ? "TipsUseItem2"
                      : skinKind === "tipsgoodequip"
                      ? "TipsGoodEquip"
                      : skinKind === "tipsequipfashion"
                      ? "TipsEquipFashion"
                      : skinKind === "tipsinsuffresources"
                      ? "TipsInsuffResources"
                      : skinKind === "tipsequipcontrast"
                      ? "TipsEquipContrast"
                      : skinKind === "tipsstarlevel"
                      ? "TipsStarLevel"
                      : skinKind === "tipsattritem"
                      ? "TipsAttrItem"
                      : skinKind === "tipsequip"
                      ? "TipsEquip"
                      : skinKind === "getprops"
                      ? "GetProps"
                      : skinKind === "gaimitem"
                      ? "GaimItem"
                      : skinKind === "giftselect"
                      ? "GiftSelect"
                      : skinKind === "giftshow"
                      ? "GiftShow"
                      : skinKind === "commondialog"
                      ? "CommonDialog"
                      : skinKind === "commontarbtn"
                      ? "CommonTarBtn"
                      : skinKind === "circletips"
                      ? "CircleTips"
                      : skinKind === "commonview"
                      ? "CommonView"
                      : skinKind === "versionupdate"
                      ? "VersionUpdate"
                      : skinKind === "activitycommon"
                      ? "ActivityCommon"
                      : skinKind === "itemcell"
                      ? "ItemCell"
                      : skinKind === "barreddot"
                      ? "BarRedDot"
                      : skinKind === "btn"
                      ? "Btn"
                      : skinKind === "mainbtn"
                      ? "MainBtn"
                      : skinKind === "miscbtn"
                      ? "MiscBtn"
                      : skinKind === "viewframe"
                      ? "ViewFrame"
                      : skinKind === "commoncontrol"
                      ? "CommonControl"
                      : skinKind === "rootskin"
                      ? "RootSkin"
                      : skinKind === "euidefault"
                      ? "EuiDefault"
                      : skinKind === "createrole"
                      ? "CreateRole"
                      : skinKind === "inspire"
                      ? "Inspire"
                      : skinKind === "changepowerful"
                      ? "ChangePowerful"
                      : skinKind === "gonggao"
                      ? "Gonggao"
                      : skinKind === "mainserverinfo"
                      ? "MainServerInfo"
                      : skinKind === "caution"
                      ? "Caution"
                      : skinKind === "guanzhi"
                      ? "Guanzhi"
                      : skinKind === "zhuanzhi"
                      ? "Zhuanzhi"
                      : skinKind === "shacheng"
                      ? "Shacheng"
                      : skinKind === "ghostauto"
                      ? "Ghostauto"
                      : skinKind === "setupdropdown"
                      ? "SetupDropdown"
                      : skinKind === "teammainadd"
                      ? "TeamMainAdd"
                      : skinKind === "crystalidentify"
                      ? "CrystalIdentify"
                      : skinKind === "growway"
                      ? "GrowWay"
                      : skinKind === "timing"
                      ? "Timing"
                      : skinKind === "magicbossinfo"
                      ? "MagicBossInfo"
                      : skinKind === "shopbatchbuy"
                      ? "ShopBatchBuy"
                      : skinKind === "dimensionboss"
                      ? "DimensionBoss"
                      : skinKind === "activitywelfare"
                      ? "ActivityWelfare"
                      : skinKind === "onlinerewardstips"
                      ? "OnlineRewardsTips"
                      : skinKind === "vipprivilege"
                      ? "VipPrivilege"
                      : skinKind === "roleexchange"
                      ? "RoleExchange"
                      : skinKind === "roleequip"
                      ? "RoleEquip"
                      : skinKind === "newring"
                      ? "NewRing"
                      : skinKind === "halidom"
                      ? "Halidom"
                      : skinKind === "ringicon"
                      ? "RingIcon"
                      : skinKind === "opentreasure"
                      ? "OpenTreasure"
                      : skinKind === "opensports"
                      ? "OpenSports"
                      : skinKind === "opengift"
                      ? "OpenGift"
                      : skinKind === "invest"
                      ? "Invest"
                      : skinKind === "sevenday"
                      ? "SevenDay"
                      : skinKind === "fubenrank"
                      ? "FubenRank"
                      : skinKind === "bagmisc"
                      ? "BagMisc"
                      : skinKind === "friendmisc"
                      ? "FriendMisc"
                      : skinKind === "activitywar"
                      ? "ActivityWar"
                      : skinKind === "wordformula"
                      ? "WordFormula"
                      : skinKind === "fourimages"
                      ? "FourImages"
                      : skinKind === "rechargerequest"
                      ? "RechargeRequest"
                      : skinKind === "recharge"
                      ? "Recharge"
                      : "MainBottom"}`
      + ` ${list.design.width}x${list.design.height}`
      + ` 节点 ${s.nodes} 已渲染 ${rendered} source缺失 ${s.sourceMissing}`
      + (buttonIcons
        ? ` 主按钮icon ${buttonIcons.applied}/${buttonIcons.buttons}` : "")
      + (skinKind === "achievedetail" && data
        ? ` 成就页${data.pageIndex ?? "?"} id${data.achieveId ?? "?"}`
          + (data.missingConf ? " 缺配置行"
            : ` 奖励${data.awardItems.length}项`)
        : skinKind === "mail" && data
        ? ` 邮件 ${data.loaded
            ? `${data.items.length}封 选中${data.selectedId ?? "无"}`
              + ` 未读${data.bottom.noReadText}`
              + ` 未领${data.bottom.noGetText}`
            : "未加载"}`
          + (listDataStats
            ? ` 红点 ${listDataStats.redDots}` : "")
        : skinKind === "friend" && data
        ? ` 好友页签${data.tabIndex} ${data.items.length}项`
          + ` 六列表[${data.counts.join("/")}]`
          + (data.emptyTipsVisible ? " 空列表" : "")
        : skinKind === "team" && data
        ? ` 组队页签${data.tabIndex} ${data.items.length}项`
          + ` 四列表[${data.counts.join("/")}]`
          + (data.emptyTipsVisible ? " 空列表" : "")
          + ` 允许组队${data.autoTeamSelected ? "勾选" : "未勾选"}`
        : skinKind === "bag" && data
        ? ` 背包页签${data.tabIndex} ${data.cells.length}格`
          + ` 容量${data.capacityText}`
          + ` 页签红点[${data.tabReds.map((r) => r.value).join("/")}]`
        : skinKind === "warehouse" && data
        ? ` 仓库页签${data.tabIndex} ${data.cells.length}格`
          + ` filled${data.filledCells} 锁${data.lockedCells}`
          + ` 可用格${data.haveGezi ?? "未知"}`
        : skinKind === "shop" && data
        ? ` 商店type${data.shopType} 页签${data.tabIndex}`
          + ` 商品${data.items.length}件`
          + (data.stale ? " 该页未拉取" : "")
          + (data.listGuarded ? " 列表守卫" : "")
        : skinKind === "role" && data
        ? ` 角色main${data.main} panel${data.panelId}`
          + (data.panelSupported
            ? ` 装备${data.equipPanel.slots.filter(
                (x) => !x.empty).length}/12`
              + ` 属性${data.attrPanel.attrRows.length}行`
            : " 子面板未做")
        : skinKind === "title" && data
        ? ` 称号${data.track} ${data.loaded
            ? `${data.items.length}项 展开${data.expandedCount}`
              + ` 佩戴${data.wornId}`
            : "未加载"}`
          + (data.truncated ? ` 缺行截断${data.truncated}` : "")
        : skinKind === "strengthen" && data
        ? ` 强化 ${data.loaded
            ? `选中pos${data.selectPos} lv${data.selectPosLv}`
              + ` 属性${data.attrRows.length}行`
              + ` 消耗${data.costs.length}项`
            : "未加载"}`
          + (data.truncated ? ` 截断${data.truncated}` : "")
        : skinKind === "fashion" && data
        ? ` 时装页签${data.tabIndex} ${data.items.length}项`
          + ` 选中id${data.selectedId ?? "无"}`
          + ` 已拥有${data.ownedCount}`
          + ` 消耗${data.costs.length}项`
        : skinKind === "bless" && data
        ? ` 祝福 ${data.loaded
            ? `${data.level}星 值${data.blessValue}`
              + ` 进度${data.progressPct}%`
              + ` 属性${data.items.length}行`
            : "未加载"}`
          + ` 红点${data.redDot1Visible ? 1 : 0}`
          + `/${data.redDot0Visible ? 1 : 0}`
        : skinKind === "circle" && data
        ? ` 转生 ${data.loaded
            ? `${data.circle}转 属性${data.items.length}行`
              + `${data.isMax ? " 已满转" : ""}`
            : "未加载"}`
          + ` 红点${data.redVisible ? 1 : 0}`
        : skinKind === "meridian" && data
        ? ` 经脉 ${data.loaded
            ? `${data.level}级 属性${data.curItems.length}`
              + `/${data.nextItems.length}行`
              + `${data.isMax ? " 已满级" : ""}`
            : "未加载"}`
          + ` 红点${data.redVisible ? 1 : 0}`
        : skinKind === "skill" && data
        ? ` 技能${data.type ? "通用" : "职业"}页`
          + ` ${data.loaded
            ? `${data.items.length}项`
            : "未加载"}`
          + ` 红点${data.redCount}`
        : skinKind === "soldiersoul" && data
        ? ` 兵魂页签${data.tabIndex}`
          + ` ${data.viewKind ?? "无视图"}`
          + ` 武器${data.weaponId ?? "无"}`
          + ` 红点${data.redPoint1 ? 1 : 0}`
          + `/${data.redPoint2 ? 1 : 0}`
        : skinKind === "setting" && data
        ? ` 设置页签${data.tabIndex}`
          + ` ${data.loaded
            ? `${Object.keys(data.checks).length}勾选`
            : "未加载"}`
          + ` 物品${data.itemRows.length}行`
          + ` 回收${data.recycleGroups.length}组`
        : skinKind === "chat" && data
        ? ` 聊天${data.view === "main"
            ? "主界面" : `页签${data.tabIndex}`}`
          + ` ${data.rows.length}行`
          + ` 频道${data.channelLabel}`
        : skinKind === "boss" && data
        ? ` Boss页签${data.tabIndex}`
          + ` mold${data.curMold ?? "无"}`
          + ` ${data.group}组`
          + ` ${data.loaded
            ? `${data.rows.length}行` : "未加载"}`
          + ` 掉落${data.drops.length}格`
        : skinKind === "privatedeals" && data
        ? ` 交易${data.view === "agree"
            ? "同意窗" : "主窗"}`
          + ` ${data.isDeals ? "交易中"
              : data.loaded ? "未交易"
              : "未加载"}`
          + ` 邀请${data.inviteCount}`
          + ` 我格${data.mySlots.filter(
              (x) => !x.empty).length}`
          + `/对方格${data.otherSlots.filter(
              (x) => !x.empty).length}`
        : skinKind === "rolepet" && data
        ? ` 圣宠选中${data.selectedIndex}`
          + ` ${data.items.length}项`
          + ` ${data.active ? "已激活"
              : data.loaded ? "未激活"
              : "未加载"}`
          + ` 按钮${data.btnVisible ? "显" : "隐"}`
          + (data.btnLabel ? ` ${data.btnLabel}` : "")
        : skinKind === "rule" && data
        ? ` 规则${data.source}`
          + (data.ruleId ? ` id${data.ruleId}` : "")
          + ` ${data.assigned
              ? `${data.contentSegments.length}段`
              : "未赋值"}`
        : skinKind === "donationrank" && data
        ? ` 捐献榜${data.loaded
            ? `页签${data.tabIndex}`
              + ` 行${data.items.length}`
              + ` 我捐${data.myDonaTion ?? "未知"}`
              + `/名次${data.myRanking ?? "未知"}`
            : "未加载"}`
          + ` min${data.minNum ?? "未知"}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "firstcharge" && data
        ? ` 首充${data.loaded
            ? `第${data.day}天`
              + ` sum${data.sum ?? "未知"}`
              + `/${data.chargeCount ?? "未知"}`
              + (data.claimed ? " 已领"
                : data.sumReached ? " 可领"
                : " 未达")
            : "未加载"}`
          + ` 礼包${data.items.length}项`
          + ` 未赋值${data.unassigned}`
        : skinKind === "secondcharge" && data
        ? ` 再充${data.loaded
            ? `sum${data.sum ?? "未知"}`
              + `/${data.threshold}`
              + (data.claimed ? " 已领"
                : data.sumReached ? " 可领"
                : " 未达")
            : "未加载"}`
          + ` 礼包${data.items.length}项`
          + ` 未赋值${data.unassigned}`
        : skinKind === "onlinerewards" && data
        ? ` 在线奖励${data.loaded
            ? `档${data.index ?? "未知"}`
              + `/${data.rewardNumMax}`
              + (data.phase === "canGet"
                ? " 可领"
                : data.phase === "finished"
                ? " 已领完" : " 未达")
            : "未加载"}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "secretland" && data
        ? ` 秘境打宝分数${data.scores.secretBoxScore}`
          + `/${data.scores.wordsBoxScore}`
          + `/${data.scores.materialsBoxScore}`
          + ` ${data.phase ?? "门槛未过"}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "autorevive" && data
        ? ` 自动复活id${data.reviveID}`
          + ` ${data.cdTimeText ?? "未启动"}`
          + ` 按钮${data.buttons.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "mapmax" && data
        ? ` 大地图${data.loaded
            ? `${data.nameLabel} nScale${data.nScale}`
            : "图未到"}`
          + ` 点${data.dots.length}`
          + ` 传送${data.teleports.length}`
          + ` 路线${data.route.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "mapmini" && data
        ? ` 小地图${data.phase}`
          + ` nScale${data.nScale}`
          + ` 点${data.dots.length}`
          + ` 传送${data.teleports.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "call" && data
        ? ` 召集${data.closedImmediately
            ? "无obj关窗"
            : data.openThrew
            ? "场景缺行抛错"
            : data.title}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "violent" && data
        ? ` 狂暴页签${data.tab}`
          + ` 行${data.rows.length}`
          + ` 状态${data.curstate}`
          + ` 消耗${data.costMoney}`
          + `/${data.curMoney}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "bossbox" && data
        ? ` 宝箱钥匙${data.keyNum}`
          + ` 选中${data.selectIndex}`
          + ` 按钮${data.btnText ?? "默认"}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "washredname" && data
        ? ` 洗红名npc${data.npcId}`
          + ` 今日次数${data.washCount}`
          + ` 抛错${data.threwStage}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "shabakrewards" && data
        ? ` 沙巴克城主${data.playerName}`
          + ` 行会${data.guildName}`
          + ` 奖励${data.rewards.length}件`
          + ` 未赋值${data.unassigned}`
        : skinKind === "npc" && data
        ? ` NPC${data.npcId}「${data.npcName}」`
          + ` 功能${data.items.length}项`
          + ` 传送${data.transItems.length}项`
          + ` 未赋值${data.unassigned}`
        : skinKind === "forge" && data
        ? ` 锻造概率档${data.probabilityID}`
          + ` 展示${data.showItems.length}`
          + ` 奖励${data.rewardState}`
          + `/${data.rewardItems.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "forgerecord" && data
        ? ` 锻造历史记录${data.items.length}条`
          + ` 残留${data.residual}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "forgerecycle" && data
        ? ` 锻造回收${data.items.length}项`
          + ` 遮罩${data.masked}`
          + ` 倒计时${data.cdCount}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "forgerefining" && data
        ? ` 锻造洗炼装备${data.equipItems.length}`
          + ` 当前属性${data.currAttrItems.length}`
          + ` 新属性${data.newAttrItems.length}`
          + ` 材料${data.costItems.length}`
          + ` 付费${data.moneyItems.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "forgeupstar" && data
        ? ` 锻造升星装备${data.equipItems.length}`
          + ` 当前属性${data.currAttrItems.length}`
          + ` 下一属性${data.nextAttrItems.length}`
          + ` 材料${data.costItems.length}`
          + ` 付费${data.moneyItems.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "forgesynthesis" && data
        ? ` 锻造合成页签${data.tabs.length}`
          + ` 选中${data.selectedTabId}`
          + `/${data.selectedSec?.index ?? "落空"}`
          + ` 条目${data.items.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "baptismwin" && data
        ? ` 洗炼父壳标题${data.title}`
          + ` 子装备${data.child.equipItems.length}`
          + ` 关闭${data.closed}`
          + ` 重开抛错${data.reopenThrew}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsskilldesc" && data
        ? ` 技能tip cond行${data.condLines.length}`
          + ` 位置${data.x},${data.y}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsmoney" && data
        ? ` 货币tip 段${data.segments.length}`
          + ` 位置${data.x},${data.y}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsbuff" && data
        ? ` buffTip 文案${data.text}`
          + ` 位置${data.x},${data.y}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsdrop" && data
        ? ` dropTip 文案${data.text}`
          + ` 位置${data.x},${data.y}`
          + ` 居中${data.centerOffset}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipslookrewards" && data
        ? ` lookRewardsTip 段${data.segments.length}`
          + ` 位置${data.x},${data.y}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipssoldiersoul" && data
        ? ` soldierSoulTip 名称${data.nameText}`
          + ` 星${data.starCount}`
          + ` 位置${data.x},${data.y}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsactor" && data
        ? ` actorTip 数字${data.digitCount}`
          + ` 图${data.jobSource}`
          + ` tween${data.tweenTotalMs}ms`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsbossrefresh" && data
        ? ` bossRefreshTip ${data.itemName}`
          + ` 图${data.iconSource}`
          + ` 勾选${data.checkBoxSelected}`
          + ` 提示${data.isShowTip}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsuseitem" && data
        ? ` useItemTip ${data.itemName}`
          + ` 图${data.iconSource}`
          + ` 标题${data.labTitle}`
          + ` 按钮${data.dressLabel}`
          + ` 倒计时${data.autoDress}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsuseitem2" && data
        ? ` useItemTip2 ${data.labTitle}`
          + ` 图${data.iconSource}`
          + ` 数量${data.lbCount}`
          + `/${data.itemNum}`
          + ` 按钮${data.dressLabel}`
          + ` 倒计时${data.autoDress}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsgoodequip" && data
        ? ` goodEquipTip ${data.itemName}`
          + ` 图${data.iconSource}`
          + ` 按钮${data.dressLabel}`
          + ` 倒计时${data.autoDress}`
          + ` 高战力${data.highPower}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsequipfashion" && data
        ? ` fashionTip ${data.nameText}`
          + ` 图${data.fashionImgSource}`
          + ` 拆分${data.splitBtn?.label ?? "无"}`
          + ` 使用${data.useItemBtn?.label ?? "无"}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsinsuffresources" && data
        ? ` insuffTip ${data.text}`
          + ` 类型${data.moneyType}`
          + ` 分支${data.branch}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsequipcontrast" && data
        ? ` contrastTip ${data.left.nameText}`
          + ` vs ${data.right.nameText}`
          + ` 分支${data.branch}`
          + ` 星行${data.left.starRows.length}`
          + `/${data.right.starRows.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsstarlevel" && data
        ? ` starLevel 图${data.source}`
          + ` 可见${data.visible}`
          + ` 分支${data.branch}`
          + ` 星行${data.row?.count ?? "-"}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsattritem" && data
        ? ` attrItem 图${data.strSource}`
          + ` 值${data.valueText}`
          + ` 分支${data.branch}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tipsequip" && data
        ? ` equip ${data.nameText}`
          + ` 底${data.imgBgSource}`
          + ` 特效${data.itemMcEff ?? "-"}`
          + ` 星${data.starCount ?? 0}`
          + ` 拆${data.splitBtn?.x ?? "-"}`
          + ` 用${data.useItemBtn?.x ?? "-"}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "getprops" && data
        ? ` getProps ${data.title}`
          + ` 描述${data.descText}`
          + ` 途径${data.items.length}`
          + ` 帧${data.frameState ?? "-"}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "gaimitem" && data
        ? ` gaimItem ${data.itemNameText}`
          + ` 描述${data.descText}`
          + ` 途径${data.items.length}`
          + ` 购买组${data.buyGrpVisible}`
          + ` 数量${data.curNum}/${data.maxNum}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "giftselect" && data
        ? ` giftSelect ${data.title}`
          + ` 条目${data.items.length}`
          + ` 选中${data.lastSelected}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "giftshow" && data
        ? ` giftShow ${data.title}`
          + ` 条目${data.items.length}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "commondialog" && data
        ? ` commonDialog ${data.titleText}`
          + ` mask${data.maskWidth}x${data.maskHeight}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "commontarbtn" && data
        ? ` commonTarBtn ${data.skinName}`
          + ` ${data.txtIcon1Source}/${data.txtIcon2Source}`
          + ` 状态${data.state}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "circletips" && data
        ? ` circleTips ${data.skinName}`
          + ` 特效${data.effFile}播${data.effPlayCount}`
          + ` 热区绑${data.closeBindCount}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "commonview" && data
        ? ` commonView ${data.className}`
          + ` 标题${data.title}`
          + ` 左钮${data.btnCofimLabel}`
          + ` 右钮${data.btnCloseLabel}`
          + ` 行动${data.action}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "versionupdate" && data
        ? ` versionUpdate ${data.className}`
          + ` 标题${data.title}`
          + ` 钮${data.btnLabel}`
          + ` 行动${data.action}`
          + ` reload${data.reloadCount}`
          + ` 穿透${data.fallthroughDefault}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "activitycommon" && data
        ? ` activityCommon ${data.className}`
          + ` 标题${data.title}`
          + ` 钮${data.btnLabel}`
          + ` actID${data.actID}`
          + ` 行动${data.action}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "itemcell" && data
        ? ` itemCell ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "barreddot" && data
        ? ` barRedDot ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "btn" && data
        ? ` btn ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.requestedState}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "mainbtn" && data
        ? ` mainbtn ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.requestedState}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "miscbtn" && data
        ? ` miscbtn ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.requestedState}`
          + (data.threw
            ? ` 抛错${data.throwStage}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "viewframe" && data
        ? ` viewframe ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.currentState}`
          + ` 标题${data.title}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "commoncontrol" && data
        ? ` commoncontrol ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.currentState}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "rootskin" && data
        ? ` rootskin ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.currentState}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "euidefault" && data
        ? ` euidefault ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.currentState}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "createrole" && data
        ? ` createrole ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 职业${data.selectJob}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "inspire" && data
        ? ` inspire ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "changepowerful" && data
        ? ` changepowerful ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "gonggao" && data
        ? ` gonggao ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "mainserverinfo" && data
        ? ` mainserverinfo ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 版本键${data.pickedKey}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "caution" && data
        ? ` caution ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 类型${data.cautionType}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "guanzhi" && data
        ? ` guanzhi ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 官职${data.office}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "zhuanzhi" && data
        ? ` zhuanzhi ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 模式${data.gameMode}`
          + ` 职业${data.selectJob}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "shacheng" && data
        ? ` shacheng ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 活动${data.actID}`
          + ` 奖励${data.rewards.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "ghostauto" && data
        ? ` ghostauto ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 目标${data.curNum}`
          + ` 消耗${data.costName}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "setupdropdown" && data
        ? ` setupdropdown ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 状态${data.currentState}`
          + ` 值${data.getLabel}`
          + ` 项${data.items.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "teammainadd" && data
        ? ` teammainadd ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 子项${data.children}`
          + ` 高${data.height}`
          + ` 标题${data.title}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "crystalidentify" && data
        ? ` crystalidentify ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` actID${data.actID}`
          + ` 项${data.items?.length ?? 0}`
          + ` 标题${data.title}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "growway" && data
        ? ` growway ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 页签${data.tabIdx}`
          + ` 项${data.items?.length ?? 0}`
          + ` 标题${data.title}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "timing" && data
        ? ` timing ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` popID${data.popID}`
          + ` closeCD${data.closeCD}`
          + ` 奖励${data.rewardViews?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "magicbossinfo" && data
        ? ` magicbossinfo ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 抛错${data.threw}`
          + ` isPlayMc${data.isPlayMc}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "shopbatchbuy" && data
        ? ` shopbatchbuy ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 抛错${data.threw}`
          + ` maxNum${data.maxNum}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "dimensionboss" && data
        ? ` dimensionboss ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 抛错${data.threw}`
          + ` hp${data.hpValue}/${data.hpMaximum}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "activitywelfare" && data
        ? ` activitywelfare ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 抛错${data.threw}`
          + ` select${data.selectActivityId}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "onlinerewardstips" && data
        ? ` onlinerewardstips ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 抛错${data.threw}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "vipprivilege" && data
        ? ` vipprivilege ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 等级${data.level}`
          + ` 列表${data.listItems?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "roleexchange" && data
        ? ` roleexchange ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 标题${data.title}`
          + ` 列表${data.listItems?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "roleequip" && data
        ? ` roleequip ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 列表${data.listItems?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "newring" && data
        ? ` newring ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 页签${data.tabItems?.length ?? 0}`
          + ` 消耗${data.costItems?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "halidom" && data
        ? ` halidom ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 四件${data.weaponItems?.length ?? 0}`
          + ` 红点${data.redVisible}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "ringicon" && data
        ? ` ringicon ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` icon${data.iconSource}`
          + ` 红点${data.redVisible}`
          + ` 未接线${data.unwired}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "opentreasure" && data
        ? ` opentreasure ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 次数${data.parts?.extractCount?.text ?? "-"}`
          + ` 红点${data.redVisible}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "opensports" && data
        ? ` opensports ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 行${data.sportsItems?.length ?? 0}`
          + ` 页签${data.tabs?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "opengift" && data
        ? ` opengift ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 礼包${data.giftItems?.length ?? 0}`
          + ` 页签${data.tabs?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "invest" && data
        ? ` invest ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 天数项${data.investmentItems?.length ?? 0}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "sevenday" && data
        ? ` sevenday ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 当前天${data.curIndex ?? 0}`
        : skinKind === "fubenrank" && data
        ? ` fubenrank ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 标题${data.title ?? ""}`
          + ` 未赋值${data.unassigned}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "bagmisc" && data
        ? ` bagmisc ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 标题${data.title ?? ""}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "friendmisc" && data
        ? ` friendmisc ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 标题${data.title ?? ""}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "activitywar" && data
        ? ` activitywar ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 标题${data.title ?? ""}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "wordformula" && data
        ? ` wordformula ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 标题${data.title ?? ""}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "fourimages" && data
        ? ` fourimages ${data.skinName}`
          + ` 宿主${data.host}`
          + ` 分支${data.branch}`
          + ` 标题${data.title ?? ""}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "recyclewin" && data
        ? ` 回收父壳标题${data.title}`
          + ` idx${data.idx}`
          + ` 回收条目${data.recycle?.items.length ?? 0}`
          + ` 合成页签${data.synthesis?.tabs.length ?? 0}`
          + ` 关闭${data.closed}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "forgewin" && data
        ? ` 锻造父壳标题${data.title}`
          + ` 子装备${data.child.equipItems.length}`
          + ` 关闭${data.closed}`
          + ` 重开抛错${data.reopenThrew}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "rechargerequest" && data
        ? ` 充值Request`
          + ` 残留${data.residual}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "recharge" && data
        ? ` 充值pf${data.pfID}`
          + ` 档位${data.assignedCount}/8`
          + (data.threwStage
            ? ` 溢出${data.overflowCount}` : "")
          + ` 未赋值${data.unassigned}`
        : skinKind === "cumulativeonline" && data
        ? ` 累计在线${data.loaded
            ? `${data.cumulTime}秒`
              + `/day${data.day}`
            : "未加载"}`
          + ` 档${data.items1.length}`
          + `+${data.items2.length}`
          + ` 红点${data.redTotal ?? "未知"}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "vip" && data
        ? ` VIP my${data.myLv ?? "未知"}`
          + ` max${data.maxLv ?? "未知"}`
          + ` show${data.showLv}`
          + ` 奖励${data.goods?.length ?? 0}`
          + ` 特权行${data.privilegeItems.length}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "flyshoes" && data
        ? ` 飞鞋页签${data.tabs.length}`
          + ` 选中id${data.selectedId}`
          + ` 目的地${data.dests.length}`
          + ` 过滤${data.filteredOut}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "rank" && data
        ? ` 排行榜type${data.type}`
          + ` 按钮${data.btns.length}`
          + ` 行${data.rows.length}/${data.total}`
          + ` 页${data.pageText}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "worship" && data
        ? ` 膜拜act${data.actID}`
          + ` 可见${data.items.filter(
              (i) => i.visible).length}`
          + ` 榜赋值${data.rankAssigned}`
          + ` 次数${data.times ?? "未赋值"}`
          + ` 未赋值${data.unassigned}`
        : skinKind === "activitycopies" && data
        ? ` 活动入口页签${data.tabCount}`
          + ` 选中act${data.selectedActivityId ?? "无"}`
          + ` 奖励${data.detail?.rewards.length ?? 0}格`
          + ` 未赋值${data.unassigned}`
        : skinKind === "fuben" && data
        ? ` 副本${data.branch}`
          + ` act${data.currentActId}`
          + `/type${data.activityType ?? "无"}`
          + ` 排行${data.rankRows.filter(
              (r) => r.visible).length}行`
          + ` 未赋值${data.unassigned}`
        : skinKind === "tradeline" && data
        ? ` 交易行${data.title ?? "无"}`
          + ` ${data.loaded ? "已加载"
              : "未加载"}`
          + ` 购买${data.buy.rows.length}`
          + ` 在售${data.selling.rows.length}`
          + ` 领取${data.receive.rows.length}`
        : skinKind === "task" && data
        ? ` 任务页签${data.tabIndex}`
          + ` ${data.loaded
            ? `${data.rows.length}行` : "未加载"}`
          + ` 队伍${data.team.count}人`
        : skinKind === "ghost" && data
        ? ` 神魔页签${data.tabIndex}`
          + ` ${data.rows.length}项`
          + ` 共鸣${data.resonance
            ? `${data.resonance.minLv}/`
              + `${data.resonance.maxLv}`
              + `+${data.resonance.bonus}` : "未知"}`
          + ` 红点${data.dotVisible ? 1 : 0}`
        : skinKind === "guild" && data
        ? ` 行会页签${data.tabIndex}`
          + ` 成员${data.counts.members}/申请${data.counts.applications}`
        : skinKind === "achievement" && data
        ? ` 成就 ${data.loaded
            ? (data.stalePage ? "页未拉取" : `${data.achieveItems.length}项`)
            : "未加载"} 页签${data.tabIndex}`
          + ` 勋章 ${data.medal ? `${data.medal.level}级` : "未加载"}`
          + (listDataStats
            ? ` 红点 ${listDataStats.redDots}` : "")
        : listDataStats
          ? ` 列表buff ${listDataStats.buffItems}`
            + ` attack ${listDataStats.attackItems}`
            + ` savior ${listDataStats.saviorVisible ? "显" : "隐"}`
          : "")
      + (labelRemeasure
        ? ` Label重测 ${labelRemeasure.remeasured}`
          + ` 改尺寸 ${labelRemeasure.resized}` : "")
      + (imageRemeasure
        ? ` Image重测改尺寸 ${imageRemeasure.resized}` : "")
      + ` 布局排布 ${s.layoutPlaced}`
      + ` Label测宽 ${s.labelMeasured}/${s.labels}`
      + ` 九宫格 ${scale9Rendered}/${s.scale9}`
      + (scale9Fallback ? ` 回退${scale9Fallback}` : "")
      + (scale9Stretched ? ` 整图拉伸${scale9Stretched}` : "")
      + (s.scale9Invalid ? ` grid无效${s.scale9Invalid}` : "")
      + ` sizeKnown=false ${s.sizeUnknown}`
      + (s.clipped ? ` clip裁剪 ${clipRendered} 跳过${clipSkipped}` : "")
      + (skinIndexInfo.loaded
        ? ` 引用展开 ${s.skinExpanded}/${s.skinRefs}`
          + ` (闭包 ${skinIndexInfo.closureSize} 皮肤)`
        : ` ⚠ skin-index 未加载 (${skinIndexInfo.error}), 引用未展开`);
    };
    await ensureAtlases(listData);
    renderOverlay(listData);
    let rebuildBusy = false, rebuildPending = null;
    skinLive.rebuild = async (data) => {
      if (rebuildBusy) { rebuildPending = data; return; }
      rebuildBusy = true;
      try {
        let cur = data;
        while (cur) {
          await ensureAtlases(cur);
          renderOverlay(cur);
          skinLive.rebuilds++;
          cur = rebuildPending; rebuildPending = null;
        }
      } catch (e) {
        skinNotice = `⚠ 皮肤覆盖层重建失败 (${e.message})`;
      } finally { rebuildBusy = false; }
    };
  })().catch((e) => {
    skinInfo = { enabled: true, loaded: false, error: e.message };
    skinNotice = `⚠ 皮肤覆盖层加载失败 (${e.message}), 现有 HUD 不受影响`;
  });
}

let grid = parseMapTiles(manifest.map.files);
const mcJson = await (await fetch(assetUrl(manifest.body.json))).json();
const sheetData = egretToPixiSpritesheet(mcJson, { image: assetUrl(manifest.body.png) });

const app = new Application();
await app.init({ resizeTo: window, background: "#1a1a1a", antialias: true });
document.body.appendChild(app.canvas);

const baseTexture = await Assets.load(assetUrl(manifest.body.png));
const sheet = new Spritesheet(baseTexture, sheetData);
await sheet.parse();
const actionNames = new Set(Object.keys(sheetData.animations));
const prefix = manifest.body.prefix;

const world = new Container();
const tileLayer = new Container();
const entityLayer = new Container();
entityLayer.sortableChildren = true;
world.addChild(tileLayer, entityLayer);
app.stage.addChild(world);

function makeEntity(x, y) {
  const sprite = new Sprite();
  sprite.position.set(x, y);
  entityLayer.addChild(sprite);
  return { sprite, x, y, dir: 0, code: "s", action: null, actionStart: 0, frame: -1 };
}

const hero = makeEntity(grid.widthPx / 2, grid.heightPx / 2);
let clones = [];
function setClones(on) {
  for (const c of clones) c.sprite.destroy();
  clones = [];
  if (!on) return;
  // 确定性伪随机散布在主角周围 1600x1000 内,压测同屏实体数
  let seed = 42;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 300; i++) {
    const c = makeEntity(
      hero.x + (rnd() - 0.5) * 1600, hero.y + (rnd() - 0.5) * 1000,
    );
    c.dir = i % 8;
    c.code = ["s", "w", "r", "a"][i % 4];
    playAction(c, c.code, -rnd() * 1000);
    clones.push(c);
  }
}

function playAction(e, code, now, { restart = false } = {}) {
  const action = pickAction(actionNames, prefix, e.dir, code);
  if (action && (restart || action !== e.action)) {
    e.action = action;
    e.actionStart = now;
    e.frame = -1;
  }
  e.code = code;
}

const LOOP_CODES = new Set(["s", "s1", "w", "r"]);
function stepEntity(e, now) {
  const frames = sheetData.animations[e.action] || [];
  const { index, done } = frameAt(
    now - e.actionStart, sheetData.meta.frameRates[e.action],
    frames.length, { loop: LOOP_CODES.has(e.code) },
  );
  if (index >= 0 && index !== e.frame) {
    e.frame = index;
    const name = frames[index];
    e.sprite.texture = sheet.textures[name];
    const anchor = sheetData.frames[name].anchor;
    e.sprite.anchor.set(anchor.x, anchor.y); // 注册点(脚下)对位
  }
  e.sprite.position.set(e.x, e.y);
  e.sprite.zIndex = e.y;
  return done;
}

// 瓦片流式:视口外扩一圈预载,窗口外卸载
const loadedTiles = new Map();
let tilesLoading = 0;
async function syncTiles(cam) {
  const view = {
    x: cam.x - grid.tileSize, y: cam.y - grid.tileSize,
    w: app.screen.width + grid.tileSize * 2,
    h: app.screen.height + grid.tileSize * 2,
  };
  const wanted = visibleTiles(grid, view);
  const { load, unload } = tileWindowDiff(new Set(loadedTiles.keys()), wanted);
  for (const key of unload) {
    const s = loadedTiles.get(key);
    loadedTiles.delete(key);
    s?.destroy();
    // 不 Assets.unload: 相机快速移动时与在途加载竞态会让纹理 source 变
    // null 崩渲染 (alphaMode); 瓦片留缓存, 回访直接命中。
  }
  for (const t of load) {
    const key = `${t.row}_${t.col}`;
    const placeholder = new Sprite();
    placeholder.position.set(t.x, t.y);
    placeholder.__url = assetUrl(manifest.map.tileDir + t.file);
    loadedTiles.set(key, placeholder);
    tileLayer.addChild(placeholder);
    tilesLoading++;
    Assets.load(placeholder.__url).then((tex) => {
      tilesLoading--;
      if (loadedTiles.get(key) === placeholder) placeholder.texture = tex;
    }).catch(() => { tilesLoading--; });
  }
}

// ---- 回放模式: fixture 帧 -> EntityStore -> 视图精灵 ----
const replayName = params.get("replay");
const replay = replayName ? {
  name: replayName,
  speed: Number(params.get("speed") || 20),
  frames: [], index: 0, acc: 0, done: false,
  store: new EntityStore(), prevViews: new Map(), views: new Map(), skills: [],
  bag: new BagStore(), // fixture 无 sys8 时面板显示未加载, 有则真实折叠
  equip: new EquipStore(), // fixture 无 sys7 时角色面板显示未加载
  chat: new ChatStore(), // fixture 有真实 9/1/9/2 系统消息
  tasks: new TaskStore(), // fixture 无 sys6, 面板显示未加载
  team: new TeamStore(), // fixture 无 sys16, 面板显示未加载
  guild: new GuildStore(), // fixture 无 sys10, 面板显示未加载
  activity: new ActivityStore(), // fixture 无 sys25, 面板显示未加载
  friends: new FriendStore(), // fixture 有真实 41/3 空好友/关注列表
  mail: new MailStore(), // fixture 有真实 50/1 一封带附件邮件
  titles: new TitleStore(), // fixture 有真实 54/2 两条称号新增
  fashions: new FashionStore(), // fixture 无 sys51, 面板显示未加载
  soldierSouls: new SoldierSoulStore(), // fixture 无 sys58, 面板显示未加载
  achievements: new AchievementStore(), // fixture 有真实 28/3 红点 x181
  shop: new ShopStore(), // fixture 无 sys12, 面板显示未加载
  circle: new CircleStore(), // fixture 无 sys11, 面板显示未加载
  bless: new BlessStore(), // fixture 无 sys18, 面板显示未加载
  strengthen: new StrengthenStore(), // fixture 无 sys29, 面板显示未加载
  boss: new BossStore(), // fixture 有真实 49/4 一帧, 列表未加载
  ghost: new GhostStore(), // fixture 无 sys31, 面板显示未加载
  warehouse: new WarehouseStore(), // fixture 无 sys23, 面板显示未加载
  globalData: new GlobalStore(), // fixture 有真实 26/8/28/78, 26/31 未注册
  rank: new RankStore(), // fixture 无 0/71, 排行榜未下发
  fuben: new FubenStore(), // fixture 无 sys20, 面板显示未下发
  drop: new DropStore(), // fixture 无 sys15, 面板显示未下发
  privateDeals: new PrivateDealsStore(), // fixture 无 sys13, 面板显示未下发
  setting: new SettingStore(), // fixture 有真实 17/3 全量设置一帧
  forge: new ForgeStore(), // fixture 无 sys19, 面板显示未下发
  tradeLine: new TradeLineStore(), // fixture 有真实 27/9 红点一帧
  petSetting: new PetSettingStore(), // fixture 有真实 34/1 宠物数0一帧, 无 sys35
  pk: new PkStore(), // fixture 有真实未注册下行 24/3 两帧 (0 后 1)
  kuafu: new KuafuStore(), // fixture 无 sys33, 面板显示未申请
  platform4366: new Platform4366Store(), // fixture 无 sys32, 面板显示未下发
  sheets: new Map(), // file -> Promise<{sheet, sheetData}|null>
} : null;
// ---- live 模式: BrowserTransport + GameSession ----
const liveMode = params.get("live") === "1" && !replay;
const EMPTY_STORE = new EntityStore();
const live = liveMode ? {
  transport: null, prevViews: new Map(), views: new Map(), sheets: new Map(),
  status: "未连接", lastMoveAt: 0, bagRequested: false, equipRequested: false,
  taskRequested: false, teamRequested: false,
  settingRequested: false,
  forgeRequested: false,
  tradeRequested: false,
  petRequested: false,
  get store() { return this.transport?.store ?? EMPTY_STORE; },
} : null;
if (live) hero.sprite.visible = false;
const entityScene = replay || live; // {store, prevViews, views, sheets}

// ---- 按图自动切清单: 0/13 mapFile -> manifest-<图>.json ----
let mapNotice = "";
const manifestLoader = new MapManifestLoader({
  fetchImpl: (url) => fetch(url),
  baseUrl: params.get("manifestDir")
    ? new URL(params.get("manifestDir"), location.href).href
    : new URL("./", manifestUrl).href,
  initial: manifest,
  initialUrl: manifestUrl.href,
  onSwitch: (next, url) => {
    manifest = next;
    manifestUrl = new URL(url);
    grid = parseMapTiles(manifest.map.files);
    for (const s of loadedTiles.values()) s.destroy();
    loadedTiles.clear(); // 在途瓦片回来时 placeholder 已不在表内, 不会贴上
    entityScene?.sheets.clear(); // assetBase 可能变, 精灵图按新清单重拉
    hero.x = Math.min(hero.x, grid.widthPx);
    hero.y = Math.min(hero.y, grid.heightPx);
    mapNotice = `已切地图清单 ${manifest.map.name} ${grid.cols}x${grid.rows}`;
  },
  onError: (err, map) => {
    mapNotice = `⚠ 地图 ${map} 清单加载失败 (${err.message}), 仍用 ${manifest.map.name} 瓦片;`
      + ` 先跑 make_slice_manifest 生成 manifest-${String(map).toLowerCase()}.json`;
  },
});
const ensureMap = (mapFile) => manifestLoader.ensure(mapFile)
  .then(() => mapNotice);

if (replay) {
  const file = replayName === "combat"
    ? "../fixtures/capture-combat-zero-20261223.json"
    : "../fixtures/capture-zero-20261222.json";
  const data = await (await fetch(new URL(file, location.href))).json();
  replay.frames = (data.frames || data.fixtureA)
    .filter((f) => f.dir === "S" && f.sys != null);
  hero.sprite.visible = false;
}
const hexBytes = (hex) => Uint8Array.from(
  { length: hex.length / 2 }, (_, i) => parseInt(hex.substr(i * 2, 2), 16));

function loadSheet(file) {
  if (!entityScene.sheets.has(file)) {
    entityScene.sheets.set(file, (async () => {
      try {
        const mc = await (await fetch(assetUrl(file + ".json"))).json();
        const data = egretToPixiSpritesheet(mc, { image: assetUrl(file + ".png") });
        const tex = await Assets.load(assetUrl(file + ".png"));
        const sh = new Spritesheet(tex, data);
        await sh.parse();
        return { sheet: sh, sheetData: data };
      } catch { return null; } // 资源缺失只留名牌/血条, 不崩回放
    })());
  }
  return entityScene.sheets.get(file);
}

function makeViewSprite(view) {
  const container = new Container();
  const name = new Text({
    text: view.name,
    style: { fontSize: 14, fill: "#ffffff", stroke: { color: "#000000", width: 3 } },
  });
  name.anchor.set(0.5, 1);
  name.position.set(0, -104);
  const hpBar = new Graphics();
  container.addChild(hpBar, name);
  entityLayer.addChild(container);
  return { container, name, hpBar, view,
           actions: createActionQueue(),
           layers: new Map(), // CharMcOrder -> {sprite,file,action,...}
           motion: createMoveMotion(view.x, view.y) };
}
function drawHpBar(vs) {
  const { hpBar, view } = vs;
  hpBar.clear();
  if (view.hpRatio == null) return;
  hpBar.rect(-24, -100, 48, 5).fill({ color: 0x222222, alpha: 0.7 });
  hpBar.rect(-24, -100, 48 * view.hpRatio, 5)
    .fill(view.hpRatio > 0.3 ? 0x33cc33 : 0xcc3333);
}
function syncEntityViews(now = performance.now()) {
  const diff = diffEntityViews(entityScene.prevViews, entityScene.store);
  entityScene.prevViews = diff.next;
  for (const view of diff.create) {
    const vs = makeViewSprite(view);
    entityScene.views.set(view.recog, vs);
    drawHpBar(vs);
  }
  for (const view of diff.update) {
    const vs = entityScene.views.get(view.recog);
    if (!vs) continue;
    // 位置变化走旧 moveTo 750ms 线性插值; 格差 >2 为传送/纠正/
    // 切图吸附 (旧 setXY), 不滑过去。
    if (view.gx !== vs.view.gx || view.gy !== vs.view.gy) {
      const jump = Math.max(Math.abs(view.gx - vs.view.gx),
                            Math.abs(view.gy - vs.view.gy));
      if (jump > 2) motionSetXY(vs.motion, view.gx, view.gy, now);
      else motionMoveTo(vs.motion, view.gx, view.gy, now);
    }
    vs.view = view; vs.name.text = view.name; drawHpBar(vs);
  }
  for (const recog of diff.remove) {
    const vs = entityScene.views.get(recog);
    if (vs) { vs.container.destroy({ children: true }); entityScene.views.delete(recog); }
  }
}
function stepReplay(dt, now) {
  replay.acc += dt * replay.speed;
  while (replay.acc >= 1 && replay.index < replay.frames.length) {
    replay.acc -= 1;
    const f = replay.frames[replay.index++];
    const buf = hexBytes(f.hex);
    const d = decodeServerPacket(buf, buf[0] | (buf[1] << 8));
    const ev = (d.sys === 0 && d.msg === 13)
      ? { type: "map", ...decodeMapChange(d.payload) }
      : (d.sys === 5 && d.msg === 1)
        ? (replay.skills = decodeSkillList(d.payload), { type: "skill-list" })
        : (d.sys === 8)
          ? replay.bag.apply(d.sys, d.msg, d.payload)
          : (d.sys === 7)
            ? replay.equip.apply(d.sys, d.msg, d.payload)
            : (d.sys === 9)
              ? replay.chat.apply(d.sys, d.msg, d.payload)
              : (d.sys === 6)
                ? replay.tasks.apply(d.sys, d.msg, d.payload)
                : (d.sys === 16)
                  ? replay.team.apply(d.sys, d.msg, d.payload)
                  : (d.sys === 10)
                    ? replay.guild.apply(d.sys, d.msg, d.payload)
                    : (d.sys === 25)
                      ? replay.activity.apply(d.sys, d.msg, d.payload)
                      : (d.sys === 41)
                        ? replay.friends.apply(d.sys, d.msg, d.payload)
                        : (d.sys === 50)
                          ? replay.mail.apply(d.sys, d.msg, d.payload)
                          : (d.sys === 54)
                            ? replay.titles.apply(d.sys, d.msg, d.payload)
                            : (d.sys === 51)
                              ? replay.fashions.apply(d.sys, d.msg, d.payload)
                              : (d.sys === 58)
                                ? replay.soldierSouls.apply(d.sys, d.msg, d.payload)
                                : (d.sys === 28)
                                  ? replay.achievements.apply(d.sys, d.msg, d.payload)
                                  : (d.sys === 12)
                                    ? replay.shop.apply(d.sys, d.msg, d.payload)
                                    : (d.sys === 11)
                                      ? replay.circle.apply(d.sys, d.msg, d.payload)
                                      : (d.sys === 18)
                                        ? replay.bless.apply(d.sys, d.msg, d.payload)
                                        : (d.sys === 29)
                                          ? replay.strengthen.apply(d.sys, d.msg, d.payload)
                                          : (d.sys === 49)
                                            ? replay.boss.apply(d.sys, d.msg, d.payload)
                                            : (d.sys === 31)
                                              ? replay.ghost.apply(d.sys, d.msg, d.payload)
                                              : (d.sys === 23)
                                                ? replay.warehouse.apply(d.sys, d.msg, d.payload)
                                                : (d.sys === 26)
                                                  ? replay.globalData.apply(d.sys, d.msg, d.payload)
                                                  : (d.sys === 0 && d.msg === 71)
                                                    ? replay.rank.apply(d.sys, d.msg, d.payload)
                                                  : (d.sys === 20)
                                                    ? replay.fuben.apply(d.sys, d.msg, d.payload)
                                                    : (d.sys === 15)
                                                      ? replay.drop.apply(d.sys, d.msg, d.payload)
                                                      : (d.sys === 13)
                                                        ? replay.privateDeals.apply(d.sys, d.msg, d.payload)
                                                        : (d.sys === 17)
                                                          ? replay.setting.apply(d.sys, d.msg, d.payload)
                                                          : (d.sys === 19)
                                                            ? replay.forge.apply(d.sys, d.msg, d.payload)
                                                            : (d.sys === 27)
                                                              ? replay.tradeLine.apply(d.sys, d.msg, d.payload)
                                                              : (d.sys === 34 || d.sys === 35)
                                                                ? replay.petSetting.apply(d.sys, d.msg, d.payload)
                                                                : (d.sys === 24)
                                                                  ? replay.pk.apply(d.sys, d.msg, d.payload)
                                                                  : (d.sys === 33)
                                                                    ? replay.kuafu.apply(d.sys, d.msg, d.payload)
                                                                    : (d.sys === 32)
                                                                      ? replay.platform4366.apply(d.sys, d.msg, d.payload)
          : applyServerMessage(replay.store, d.sys, d.msg, d.payload);
    if (ev?.type === "map") {
      ensureMap(ev.mapFile);
      // 旧 fubenID setter: 变化清
      // currentActId + timeRemaining
      if (replay.fuben.setFubenID(ev.fubenID))
        replay.activity.currentActId = 0;
      replay.drop.clearMap(); // 旧 dCGQ 切图清掉落
    }
    if (ev?.type === "other-player") {
      roleUi.mode = "other"; roleUi.open = true; updateRolePanel(true);
    }
    noteEventAction(ev, now);
    noteSkinEvent(ev, replay.store);
  }
  replay.done = replay.index >= replay.frames.length;
  stepEntityViews(now);
}
function noteEventAction(ev, now) {
  let code = actionCodeForEvent(ev);
  const recog = eventRecog(ev);
  if (!code || !recog || code === "d" || code === "s") return;
  // 施法动作码由 SkillConf.action 决定 (1=a/2=c/行缺失=a/其余不播)
  if (ev.type === "cast") {
    code = castActionCode(configTables?.skills.get(ev.skillId));
    if (!code) return;
  }
  syncEntityViews(now);
  const vs = entityScene.views.get(recog);
  if (!vs) return;
  // 怪物/宠物/NPC 受击不播 h (旧 isCharRole 才播 HIT, 其余 +1ms)
  if (code === "h" && !vs.view.human) return;
  // 旧动作队列: FIFO 排队, 时长按 SAM_*_TIME (普攻 900/攻速,
  // 施法 1000, 受击 750, 走/跑 750), 受击可被后续动作截断
  enqueueAction(vs.actions, code, now, {
    durationMs: actionDurationMs(code, {
      ackRate: vs.view.ackRate, human: vs.view.human,
      skillId: ev.skillId ?? null,
    }),
  });
}
function stepEntityViews(now) {
  syncEntityViews(now);
  for (const vs of entityScene.views.values()) {
    const { view } = vs;
    const code = view.dead ? "d"
      : (advanceActionQueue(vs.actions, now) ?? view.code);
    // 人物多层按旧 FRAME_ODER[dir] 显示序 (layersFor 已排好,
    // z 为下标) 叠放于名牌/血条之下; 套装/怪物/NPC 只有 body。
    const wanted = layersFor(view, code);
    const wantedOrders = new Set(wanted.map((l) => l.order));
    for (const [order, ls] of vs.layers) {
      if (!wantedOrders.has(order)) {
        ls.sprite.destroy(); vs.layers.delete(order);
      }
    }
    for (const layer of wanted) {
      let ls = vs.layers.get(layer.order);
      if (!ls) {
        ls = { sprite: new Sprite(), file: null, action: null,
               actionStart: now, frame: -1, entry: null };
        if (layer.blend === "add") ls.sprite.blendMode = "add";
        vs.layers.set(layer.order, ls);
        vs.container.addChildAt(ls.sprite, layer.z);
      }
      if (layer.file !== ls.file || layer.action !== ls.action) {
        ls.file = layer.file; ls.action = layer.action;
        ls.actionStart = now; ls.frame = -1; ls.entry = null;
        const file = layer.file;
        loadSheet(file).then((entry) => {
          if (ls.file === file) ls.entry = entry;
        });
      }
      if (ls.entry) {
        const frames = ls.entry.sheetData.animations[layer.action] || [];
        const { index } = frameAt(now - ls.actionStart,
          ls.entry.sheetData.meta.frameRates[layer.action], frames.length,
          { loop: layer.loop || LOOP_CODES.has(code) });
        if (index >= 0 && index !== ls.frame) {
          ls.frame = index;
          const frameName = frames[index];
          ls.sprite.texture = ls.entry.sheet.textures[frameName];
          const anchor = ls.entry.sheetData.frames[frameName].anchor;
          ls.sprite.anchor.set(anchor.x, anchor.y);
        }
      }
      ls.sprite.scale.x = view.mirrorX;
      // 方向变化时 FRAME_ODER 序随之变, 每帧按 z 重排到名牌之下
      if (vs.container.getChildIndex(ls.sprite) !== layer.z)
        vs.container.addChildAt(ls.sprite, layer.z);
    }
    const renderPos = motionAdvance(vs.motion, now);
    vs.container.position.set(renderPos.x, renderPos.y);
    vs.container.zIndex = renderPos.y;
  }
}
function entityFocus() {
  const self = entityScene.store.self;
  const vs = (self && entityScene.views.get(String(self.recog)))
    || entityScene.views.values().next().value;
  // 相机跟插值渲染位置, 不跟逻辑格, 避免逐格跳动
  return vs ? { x: vs.motion.x, y: vs.motion.y } : hero;
}

// ---- live 登录面板与操作 ----
function nearestMonster(maxDistPx = Infinity, from = null) {
  const ses = live.transport?.session;
  const pos = ses?.selfPos;
  if (!pos) return null;
  const origin = from ?? gridToPixel(pos.x, pos.y);
  let best = null, bestD = maxDistPx;
  for (const e of live.store.entities.values()) {
    if (e.kind !== "monster" || e.dead) continue;
    const v = live.views.get(String(e.recog))?.view;
    if (!v) continue;
    const d = Math.hypot(v.x - origin.x, v.y - origin.y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}
if (live) {
  const panel = document.getElementById("live");
  panel.hidden = false;
  const $ = (id) => document.getElementById(id);
  const setStatus = (t) => { live.status = t; $("live-status").textContent = t; };
  $("live-connect").addEventListener("click", () => {
    try {
      live.transport?.close();
      live.bagRequested = false;
      live.equipRequested = false;
      live.taskRequested = false;
      live.teamRequested = false;
      live.settingRequested = false;
      live.skillRequested = false;
      live.forgeRequested = false;
      live.tradeRequested = false;
      live.petRequested = false;
      live.prevViews = new Map();
      for (const vs of live.views.values()) vs.container.destroy({ children: true });
      live.views = new Map();
      const transport = new BrowserTransport({
        url: $("live-url").value.trim(),
        isMobile: params.get("mobile") === "1",
        onEvent: (ev) => {
          noteEventAction(ev, performance.now());
          noteSkinEvent(ev, transport.session.store);
          if (ev.type === "state") {
            setStatus(`状态 ${ev.state}`);
            if (ev.state === "in-game" && !live.bagRequested) {
              live.bagRequested = true;
              try { transport.session.requestBag(); }
              catch { /* 状态竞态, 面板刷新按钮可重试 */ }
            }
            if (ev.state === "in-game" && !live.equipRequested) {
              live.equipRequested = true;
              try { transport.session.requestEquip(); }
              catch { /* 状态竞态, 面板刷新按钮可重试 */ }
            }
            if (ev.state === "in-game" && !live.taskRequested) {
              live.taskRequested = true;
              try { transport.session.requestTasks(); }
              catch { /* 状态竞态, 面板刷新按钮可重试 */ }
            }
            if (ev.state === "in-game" && !live.teamRequested) {
              live.teamRequested = true;
              try { transport.session.requestTeam(); }
              catch { /* 状态竞态, 面板刷新按钮可重试 */ }
            }
            if (ev.state === "in-game" && forgeUi.open && !live.forgeRequested) {
              live.forgeRequested = true;
              // 旧 ForgeView/ForgeRecycleView
              // 打开拉 19/3+19/7
              try {
                transport.session.requestForgeProbability();
                transport.session.requestForgeRecycleList();
              } catch { /* 状态竞态, 面板可重试 */ }
            }
            if (ev.state === "in-game" && tradeUi.open && !live.tradeRequested) {
              live.tradeRequested = true;
              // 旧 TradeLineWin 打开
              // 默认购买页签拉 27/1
              try {
                transport.session.requestTradeBuyList();
              } catch { /* 状态竞态, 面板可重试 */ }
            }
            if (ev.state === "in-game" && petUi.open && !live.petRequested) {
              live.petRequested = true;
              // 旧 RolePetView 打开
              // 拉 35/1
              try {
                transport.session.requestPetList();
              } catch { /* 状态竞态, 面板可重试 */ }
            }
            if (ev.state === "in-game" && !live.skillRequested) {
              live.skillRequested = true;
              // 技能列表进图不主动下发, 主动拉 5/1
              // (2026-12-25 零区 live 实测)
              try { transport.session.requestSkills(); }
              catch { /* 状态竞态 */ }
            }
            if (ev.state === "in-game" && !live.settingRequested) {
              live.settingRequested = true;
              // 旧进图初始化拉快捷键
              // 17/1|11 (NWRFmB)
              try { transport.session.requestShortcutKeys(); }
              catch { /* 状态竞态, 面板可重试 */ }
            }
          }
          else if (ev.type === "shop-open") {
            // 12/3 服务端开店: 打开面板定位类型/页签
            // (会话已补发 12/1; small=-1 时页签待选)
            shopUi.open = true;
            shopUi.shopType = ev.shopType;
            shopUi.shopSmallType = ev.shopSmallType > 0
              ? ev.shopSmallType : null;
            setStatus(`商店打开 type=${ev.shopType} tab=${ev.shopSmallType}`);
            updateShopPanel(true);
          }
          else if (ev.type === "role-list") {
            const sel = $("live-role");
            sel.replaceChildren(...ev.roles.map((r) => {
              const o = document.createElement("option");
              o.value = r.id; o.textContent = `${r.name} Lv${r.level}`;
              return o;
            }));
            $("live-enter").disabled = ev.roles.length === 0;
            setStatus(`已登录, ${ev.roles.length} 个角色, 选角进图`);
          } else if (ev.type === "login-error") setStatus(`登录失败 code=${ev.code}`);
          else if (ev.type === "map") {
            setStatus(`地图 ${ev.mapName} (${ev.mapFile}), 切清单中…`);
            ensureMap(ev.mapFile).then((notice) =>
              setStatus(`地图 ${ev.mapName} (${ev.mapFile}) ${notice}`));
          } else if (ev.type === "transport-close")
            setStatus(ev.manual ? "已断开" : "连接断开, 自动重连中…");
          else if (ev.type === "decode-error")
            setStatus(`坏包计数 ${transport.session.decodeErrors}`);
        },
      });
      live.transport = transport;
      transport.connect($("live-account").value.trim(),
        $("live-token").value, Number($("live-server").value || 1));
      $("live-token").value = ""; // token 只留内存 (session), 面板即清
      setStatus("连接中…");
    } catch (e) { setStatus(`连接失败: ${e.message}`); }
  });
  $("live-enter").addEventListener("click", () => {
    try { live.transport.session.enterGame(Number($("live-role").value)); }
    catch (e) { setStatus(e.message); }
  });
  $("live-disconnect").addEventListener("click", () => live.transport?.close());
  app.canvas.addEventListener("pointerdown", (ev) => {
    const ses = live.transport?.session;
    if (ses?.state !== "in-game") return;
    const worldPt = { x: ev.clientX - world.position.x,
                      y: ev.clientY - world.position.y };
    const m = nearestMonster(128, worldPt);
    if (m) ses.lockTarget(m.recog);
  });
}
function liveKeyAction(ev) {
  const ses = live.transport?.session;
  if (!ses || ses.state !== "in-game") return;
  if (ev.key.toLowerCase() === "f") {
    const m = nearestMonster();
    if (m) ses.lockTarget(m.recog);
    return;
  }
  const idx = Number(ev.key) - 1;
  if (idx >= 0 && idx < 6 && ses.skills[idx]) {
    try { ses.useSkill(ses.skills[idx].id ?? ses.skills[idx].skillId); }
    catch { /* 技能形状未定版, 失败不崩页面 */ }
  }
}
function stepLiveMove(now) {
  const ses = live.transport?.session;
  if (!ses || ses.state !== "in-game") return;
  const vx = (keys.has("d") || keys.has("arrowright") ? 1 : 0)
    - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  const vy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0)
    - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  if (!vx && !vy) return;
  const walk = keys.has("shift");
  // 步频节流: 旧动作队列 SAM_WALK/RUN_TIME 均为 750ms,
  // 下一动作须等 m_dwNextActionTime (走/跑相同)
  if (now - live.lastMoveAt < MOVE_TIME_MS) return;
  live.lastMoveAt = now;
  const dir = dirFromVector(vx, vy);
  try { ses.move(dir, { run: !walk }); } catch { /* 状态变化竞态 */ }
  const selfVs = live.views.get(String(ses.self?.recog));
  if (selfVs) {
    const code = walk ? "w" : "r";
    enqueueAction(selfVs.actions, code, now,
      { durationMs: actionDurationMs(code) });
  }
}

const keys = new Set();
let oneShotUntil = 0;
addEventListener("keydown", (ev) => {
  if (ev.target instanceof HTMLInputElement ||
      ev.target instanceof HTMLSelectElement) return;
  keys.add(ev.key.toLowerCase());
  if (entityScene && ev.key.toLowerCase() === "b") { toggleBagPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "c") { toggleRolePanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "h") { toggleChatPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "t") { toggleTaskPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "g") { toggleTeamPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "y") { toggleGuildPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "v") { toggleActivityPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "o") { toggleFriendPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "m") { toggleMailPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "n") { toggleTitlePanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "p") { toggleFashionPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "u") { toggleSoulPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "k") { toggleAchievePanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "i") { toggleShopPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "r") { toggleCirclePanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "l") { toggleBlessPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "j") { toggleStrengthenPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "x") { toggleBossPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "z") { toggleGhostPanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "q") { toggleWarehousePanel(); return; }
  if (entityScene && ev.key.toLowerCase() === "e") { toggleGlobalPanel(); return; }
  if (entityScene && ev.key === "7") { toggleFubenPanel(); return; }
  if (entityScene && ev.key === "8") { toggleDropPanel(); return; }
  if (entityScene && ev.key === "9") { toggleDealsPanel(); return; }
  if (entityScene && ev.key === "0") { toggleSettingPanel(); return; }
  if (entityScene && ev.key === "-") { toggleForgePanel(); return; }
  if (entityScene && ev.key === "=") { toggleTradePanel(); return; }
  if (entityScene && ev.key === "[") { togglePetPanel(); return; }
  if (entityScene && ev.key === "]") { togglePkKuafuPanel(); return; }
  if (entityScene && ev.key === "Enter") {
    chatUi.open = true; updateChatPanel(true);
    document.getElementById("chat-input").focus(); return;
  }
  if (entityScene && ev.key === "Escape"
      && (bagUi.open || roleUi.open || taskUi.open || teamUi.open
          || guildUi.open || activityUi.open || friendUi.open
          || mailUi.open || titleUi.open || fashionUi.open
          || soulUi.open || achieveUi.open || shopUi.open
          || circleUi.open || blessUi.open || strengthenUi.open
          || bossUi.open || ghostUi.open
          || warehouseUi.open || globalUi.open
          || fubenUi.open || dropUi.open
          || dealsUi.open
          || settingUi.open
          || forgeUi.open
          || tradeUi.open
          || petUi.open
          || pkKuafuUi.open)) {
    bagUi.open = false; roleUi.open = false; taskUi.open = false;
    teamUi.open = false; guildUi.open = false; activityUi.open = false;
    friendUi.open = false; mailUi.open = false; titleUi.open = false;
    fashionUi.open = false; soulUi.open = false;
    achieveUi.open = false; shopUi.open = false;
    circleUi.open = false; blessUi.open = false;
    strengthenUi.open = false; bossUi.open = false;
    ghostUi.open = false; stopGhostAuto();
    warehouseUi.open = false;
    warehouseUi.saveSelect = false;
    globalUi.open = false;
    fubenUi.open = false;
    dropUi.open = false;
    dealsUi.open = false;
    settingUi.open = false;
    forgeUi.open = false;
    tradeUi.open = false;
    petUi.open = false;
    pkKuafuUi.open = false;
    stopBlessAuto(); // 旧 hideView 停自动定时
    updateBagPanel(true); updateRolePanel(true); updateTaskPanel(true);
    updateTeamPanel(true); updateGuildPanel(true); updateActivityPanel(true);
    updateFriendPanel(true); updateMailPanel(true); updateTitlePanel(true);
    updateFashionPanel(true); updateSoulPanel(true);
    updateAchievePanel(true); updateShopPanel(true);
    updateCirclePanel(true); updateBlessPanel(true);
    updateStrengthenPanel(true); updateBossPanel(true);
    updateGhostPanel(true);
    updateWarehousePanel(true);
    updateGlobalPanel(true);
    updateFubenPanel(true);
    updateDropPanel(true);
    updateDealsPanel(true);
    updateSettingPanel(true);
    updateForgePanel(true);
    updateTradePanel(true);
    updatePetPanel(true);
    updatePkKuafuPanel(true);
    return;
  }
  if (live) { liveKeyAction(ev); return; }
  const codes = { 1: "a", 2: "c", 3: "h", 4: "d", 5: "s", 6: "s1" };
  if (codes[ev.key]) {
    playAction(hero, codes[ev.key], performance.now(), { restart: true });
    oneShotUntil = performance.now() + 4000; // 单次动作播完由 step 回站立,这里给上限
  }
  if (ev.key === " ") { ev.preventDefault(); setClones(clones.length === 0); }
});
addEventListener("keyup", (ev) => keys.delete(ev.key.toLowerCase()));
if (!replay && !live && params.get("clones") === "300") setClones(true);

// ---- 底部游戏 HUD (src/hud.mjs 纯逻辑, 回放/live 共用) ----
const gameHudEl = document.getElementById("gamehud");
let gameHud = null;
const esc = (t) => String(t ?? "").replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function barHtml(cls, bar, label) {
  const pct = bar.ratio == null ? 0 : (bar.ratio * 100).toFixed(1);
  return `<div class="bar ${cls}"><i style="width:${pct}%"></i>`
    + `<span>${label} ${esc(bar.text)}</span></div>`;
}
function updateGameHud() {
  if (!entityScene) { gameHudEl.hidden = true; gameHud = null; return; }
  const ses = live?.transport?.session;
  const target = ses?.targetRecog != null
    ? entityScene.store.get(ses.targetRecog) : null;
  gameHud = hudStateFor({
    self: entityScene.store.self,
    skills: replay ? replay.skills : (ses?.skills ?? []),
    target, tables: configTables,
  });
  gameHudEl.hidden = !gameHud.visible;
  if (!gameHud.visible) return;
  const t = gameHud.target;
  gameHudEl.innerHTML =
    `<div>${esc(gameHud.name)} Lv.${gameHud.level ?? "?"}`
    + `${gameHud.circle ? ` ${gameHud.circle}转` : ""}`
    + `${t ? `　目标 ${esc(t.name)} Lv.${t.level ?? "?"} 血 ${esc(t.hp.text)}` : ""}</div>`
    + barHtml("hp", gameHud.hp, "HP") + barHtml("mp", gameHud.mp, "MP")
    + barHtml("exp", gameHud.exp, "EXP")
    + `<div class="slots">${gameHud.skillSlots.map((s) => s.empty
        ? `<div class="slot off">${s.key}<br>空</div>`
        : `<div class="slot ${s.ready ? "ready" : "off"}"`
          + `${bgStyle(iconResolver?.skillSlotBackground(s, 44))}`
          + ` title="${esc(s.name)}${s.iconName ? ` 图标资源 ${esc(s.iconName)}` : ""}">`
          + `<span class="slottext">${s.key} ${esc(s.name)}`
          + `<br>Lv.${s.level ?? "?"}${s.cdMs ? ` CD${(s.cdMs / 1000).toFixed(1)}s` : ""}</span></div>`
      ).join("")}</div>`;
}

// ---- 背包面板 (src/bag_panel.mjs 纯逻辑, 回放/live 共用) ----
const bagPanelEl = document.getElementById("bagpanel");
const bagUi = { open: params.get("bag") === "1", tab: 0,
  selectedSeries: null, signature: "", iconsRendered: false }; // ?bag=1 直达打开面板
let bagPanel = null;
function currentBag() {
  return replay ? replay.bag : (live?.transport?.session?.bag ?? null);
}
function toggleBagPanel() {
  bagUi.open = !bagUi.open;
  updateBagPanel(true);
}
function updateBagPanel(force = false) {
  if (!entityScene) { bagPanelEl.hidden = true; bagPanel = null; return; }
  bagPanel = bagPanelStateFor({
    bag: currentBag(), tables: configTables,
    tab: bagUi.tab, open: bagUi.open, selectedSeries: bagUi.selectedSeries,
  });
  bagPanelEl.hidden = !bagPanel.open;
  if (!bagPanel.open) { bagUi.signature = ""; return; }
  // 图标图集异步到达后须重绘一次 (签名本身不含图标状态)
  const iconsReady = !!iconResolver;
  if (!force && bagPanel.signature === bagUi.signature
      && iconsReady === bagUi.iconsRendered) return;
  bagUi.signature = bagPanel.signature;
  bagUi.iconsRendered = iconsReady;
  const cellHtml = (c) => {
    if (c.empty) return `<div class="cell empty"></div>`;
    const bg = iconResolver?.bagCellBackground(c, 48);
    return `<div class="cell${c.selected ? " sel" : ""}" data-series="${c.series}"`
      + `${bgStyle(bg)}`
      + ` title="${esc(c.name)}${c.iconName ? ` 图标资源 ${esc(c.iconName)}` : ""}">`
      + (bg
        ? `<span class="cellname">${esc(c.name)}</span>`
        : `${esc(c.name)}`)
      + `${c.starText ? ` ${esc(c.starText)}` : ""}`
      + `${c.bestEquip ? " ★" : ""}`
      + (c.countText ? `<span class="n">x${esc(c.countText)}</span>` : "")
      + `</div>`;
  };
  bagPanelEl.innerHTML =
    `<div><b>背包</b> ${esc(bagPanel.summaryText)}`
    + (roleUi.mode === "other"
        ? ` <button data-act="self">返回自己(C)</button>`
        : ` <button data-act="refresh">刷新</button>`)
    + ` <button data-act="close">关闭(B)</button></div>`
    + `<div class="tabs">${bagPanel.tabs.map((t) =>
        `<button data-tab="${t.tab}" class="${t.active ? "on" : ""}">`
        + `${esc(t.label)} ${t.used}/${t.gridNum}</button>`).join("")}</div>`
    + (bagPanel.loaded
        ? `<div class="grid">${bagPanel.cells.map(cellHtml).join("")}</div>`
        : `<div>背包未加载: live 进图自动请求, 回放 fixture 无 sys8 时为空。</div>`)
    + `<div class="detail">${esc(bagCellDetailText(bagPanel.selected))}</div>`;
}
bagPanelEl.addEventListener("click", (ev) => {
  const tabBtn = ev.target.closest("[data-tab]");
  if (tabBtn) { bagUi.tab = Number(tabBtn.dataset.tab); updateBagPanel(true); return; }
  const act = ev.target.closest("[data-act]")?.dataset.act;
  if (act === "close") { bagUi.open = false; updateBagPanel(true); return; }
  if (act === "refresh") {
    try { live?.transport?.session?.requestBag(); } catch { /* 未进图忽略 */ }
    return;
  }
  const cell = ev.target.closest("[data-series]");
  if (cell) {
    bagUi.selectedSeries = Number(cell.dataset.series);
    // 旧 BagView 单击: 存取勾选且仓库窗
    // 开着时单击背包物品存入 23/2
    const ses = live?.transport?.session;
    if (ses && warehouseUi.open
        && warehouseUi.saveSelect) {
      try {
        ses.requestWarehouseSave(
          Number(cell.dataset.series));
        live.status = "仓库存入已发";
      } catch (e) {
        live.status = `仓库存入失败: ${e.message}`;
      }
    }
    updateBagPanel(true);
  }
});
bagPanelEl.addEventListener("dblclick", (ev) => {
  const cell = ev.target.closest("[data-series]");
  const ses = live?.transport?.session;
  if (!cell || !ses) return; // 回放模式双击不发包
  try {
    // 旧 useBagItem: 仓库窗开着双击改
    // 存入 23/2 (不使用/穿戴)
    if (warehouseUi.open) {
      ses.requestWarehouseSave(
        Number(cell.dataset.series));
      live.status = "仓库存入已发";
    }
    // 装备页签双击穿戴 (7/1), 其余页签使用物品 (8/8), 核旧客户端
    else if (bagUi.tab === 1) ses.wearEquip(Number(cell.dataset.series));
    else ses.useItem(Number(cell.dataset.series));
  } catch (e) { live.status = `使用/穿戴失败: ${e.message}`; }
});

// ---- 角色/装备面板 (src/role_panel.mjs 纯逻辑, 回放/live 共用) ----
const rolePanelEl = document.getElementById("rolepanel");
const roleUi = { open: params.get("role") === "1", selectedPos: null,
  mode: "self", signature: "", iconsRendered: false }; // ?role=1 直达打开面板
let rolePanel = null;
function currentEquip() {
  return replay ? replay.equip : (live?.transport?.session?.equip ?? null);
}
function toggleRolePanel() {
  if (roleUi.open && roleUi.mode === "other") {
    roleUi.mode = "self"; roleUi.selectedPos = null;
    updateRolePanel(true); return;
  }
  roleUi.mode = "self";
  roleUi.open = !roleUi.open;
  updateRolePanel(true);
}
function currentOther() {
  return replay ? replay.equip.other
    : (live?.transport?.session?.equip?.other ?? null);
}
function updateRolePanel(force = false) {
  if (!entityScene) { rolePanelEl.hidden = true; rolePanel = null; return; }
  rolePanel = roleUi.mode === "other"
    ? otherRolePanelStateFor({ other: currentOther(),
        tables: configTables, open: roleUi.open,
        selectedPos: roleUi.selectedPos })
    : rolePanelStateFor({
        self: entityScene.store.self, equip: currentEquip(),
        tables: configTables, open: roleUi.open,
        selectedPos: roleUi.selectedPos,
      });
  rolePanelEl.hidden = !rolePanel.open;
  if (!rolePanel.open) { roleUi.signature = ""; return; }
  const iconsReady = !!iconResolver;
  if (!force && rolePanel.signature === roleUi.signature
      && iconsReady === roleUi.iconsRendered) return;
  roleUi.signature = rolePanel.signature;
  roleUi.iconsRendered = iconsReady;
  const id = rolePanel.identity;
  const cellHtml = (c) => {
    if (c.empty) return `<div class="cell empty"><span class="slotlabel">${esc(c.label)}</span><br>空</div>`;
    const bg = iconResolver?.bagCellBackground(c, 48);
    return `<div class="cell${c.selected ? " sel" : ""}" data-pos="${c.pos}"`
      + ` data-series="${c.series}"${bgStyle(bg)}`
      + ` title="${esc(c.label)} ${esc(c.name)}${c.iconName ? ` 图标资源 ${esc(c.iconName)}` : ""}">`
      + `<span class="slotlabel">${esc(c.label)}</span>`
      + (bg ? `<span class="cellname">${esc(c.name)}</span>` : `<br>${esc(c.name)}`)
      + `${c.starText ? ` ${esc(c.starText)}` : ""}${c.bestEquip ? " ★" : ""}</div>`;
  };
  rolePanelEl.innerHTML =
    `<div><b>${roleUi.mode === "other" ? "他人角色" : "角色"}</b> ${id ? `${esc(id.name)} Lv.${id.level ?? "?"}`
      + `${id.circle ? ` ${id.circle}转` : ""} ${esc(id.jobLabel)}` : "未进图"}`
    + ` ${esc(rolePanel.summaryText)}`
    + (roleUi.mode === "other"
        ? ` <button data-act="self">返回自己(C)</button>`
        : ` <button data-act="refresh">刷新</button>`)
    + ` <button data-act="close">关闭(C)</button></div>`
    + (id ? `<div>HP ${esc(id.hp.text)}　MP ${esc(id.mp.text)}`
      + `　经验 ${esc(id.exp.text)}</div>` : "")
    + (rolePanel.stats.length
        ? `<div class="stats">${rolePanel.stats.map((r) =>
            `<span>${esc(r.label)} ${esc(r.value)}</span>`).join("")}</div>`
        : "")
    + (rolePanel.loaded
        ? `<div class="grid">${rolePanel.slots.map(cellHtml).join("")}</div>`
        : `<div>装备未加载: live 进图自动请求 7/3, 回放 fixture 无 sys7 时为空。</div>`)
    + `<div class="detail">${esc(roleSlotDetailText(rolePanel.selected))}</div>`;
}
rolePanelEl.addEventListener("click", (ev) => {
  const act = ev.target.closest("[data-act]")?.dataset.act;
  if (act === "close") { roleUi.open = false; updateRolePanel(true); return; }
  if (act === "self") { roleUi.mode = "self"; roleUi.selectedPos = null;
    updateRolePanel(true); return; }
  if (act === "refresh") {
    try { live?.transport?.session?.requestEquip(); } catch { /* 未进图忽略 */ }
    return;
  }
  const cell = ev.target.closest("[data-pos]");
  if (cell) { roleUi.selectedPos = Number(cell.dataset.pos); updateRolePanel(true); }
});
rolePanelEl.addEventListener("dblclick", (ev) => {
  const cell = ev.target.closest("[data-pos]");
  const ses = live?.transport?.session;
  if (!cell || !ses || roleUi.mode === "other") return; // 回放/他人面板双击不发包
  try { ses.takeOffEquip(Number(cell.dataset.series), Number(cell.dataset.pos)); }
  catch (e) { live.status = `脱装备失败: ${e.message}`; }
});

// ---- 聊天面板 (src/chat_panel.mjs 纯逻辑, 回放/live 共用) ----
const chatPanelEl = document.getElementById("chatpanel");
const chatTabsEl = document.getElementById("chat-tabs");
const chatLinesEl = document.getElementById("chat-lines");
const chatInputEl = document.getElementById("chat-input");
const chatTargetEl = document.getElementById("chat-target");
const chatUi = { open: true, tab: -1, signature: "" };
let chatPanel = null;
function currentChat() {
  return replay ? replay.chat : (live?.transport?.session?.chat ?? null);
}
function toggleChatPanel() {
  chatUi.open = !chatUi.open;
  updateChatPanel(true);
}
function updateChatPanel(force = false) {
  if (!entityScene) { chatPanelEl.hidden = true; chatPanel = null; return; }
  chatPanel = chatPanelStateFor({
    chat: currentChat(), tab: chatUi.tab, open: chatUi.open,
  });
  chatPanelEl.hidden = !chatPanel.open;
  if (!chatPanel.open) { chatUi.signature = ""; return; }
  if (!force && chatPanel.signature === chatUi.signature) return;
  chatUi.signature = chatPanel.signature;
  chatTabsEl.innerHTML = chatPanel.tabs.map((t) =>
    `<button data-tab="${t.id}" class="${t.active ? "on" : ""}">`
    + `${esc(t.label)}${t.count ? ` ${t.count}` : ""}</button>`).join("");
  const stick = chatLinesEl.scrollTop + chatLinesEl.clientHeight
    >= chatLinesEl.scrollHeight - 8;
  chatLinesEl.innerHTML = chatPanel.lines.length
    ? chatPanel.lines.map((l) =>
        `<div><span class="ch">[${esc(l.channelLabel)}]</span> `
        + `<span${l.color ? ` style="color:${esc(l.color)}"` : ""}>`
        + `${esc(l.display)}</span></div>`).join("")
    : `<div>暂无消息</div>`;
  if (stick) chatLinesEl.scrollTop = chatLinesEl.scrollHeight;
  chatTargetEl.hidden = chatPanel.activeTab !== 0;
  chatInputEl.placeholder = live
    ? (chatPanel.sendable ? "Enter 发送" : "该页签不能发言, 切到可发频道")
    : "回放模式不可发送";
}
chatTabsEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-tab]");
  if (btn) { chatUi.tab = Number(btn.dataset.tab); updateChatPanel(true); }
});
function sendChatFromPanel() {
  const ses = live?.transport?.session;
  if (!ses) { live && (live.status = "未连接, 不能发送聊天"); return; }
  const channel = chatPanel?.activeTab === -1 ? 4 : chatPanel?.activeTab;
  try {
    ses.sendChat(channel, chatInputEl.value,
      { target: chatTargetEl.value.trim() });
    chatInputEl.value = "";
  } catch (e) { live.status = `聊天发送失败: ${e.message}`; }
}
document.getElementById("chat-send")
  .addEventListener("click", sendChatFromPanel);
chatInputEl.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") sendChatFromPanel();
  if (ev.key === "Escape") chatInputEl.blur();
  ev.stopPropagation();
});
chatTargetEl.addEventListener("keydown", (ev) => ev.stopPropagation());

// ---- 任务面板 (src/task_panel.mjs 纯逻辑, 回放/live 共用) ----
const taskPanelEl = document.getElementById("taskpanel");
const taskUi = { open: params.get("task") === "1", signature: "" };
let taskPanel = null;
function currentTasks() {
  return replay ? replay.tasks : (live?.transport?.session?.tasks ?? null);
}
function toggleTaskPanel() {
  taskUi.open = !taskUi.open;
  updateTaskPanel(true);
}
function updateTaskPanel(force = false) {
  if (!entityScene) { taskPanelEl.hidden = true; taskPanel = null; return; }
  taskPanel = taskPanelStateFor({
    tasks: currentTasks(), tables: configTables, open: taskUi.open,
  });
  taskPanelEl.hidden = !taskPanel.open;
  if (!taskPanel.open) { taskUi.signature = ""; return; }
  if (!force && taskPanel.signature === taskUi.signature) return;
  taskUi.signature = taskPanel.signature;
  taskPanelEl.innerHTML =
    `<div><b>任务</b> ${esc(taskPanel.summaryText)}`
    + ` <button data-act="refresh">刷新</button>`
    + ` <button data-act="close">关闭(T)</button></div>`
    + (taskPanel.loaded
        ? (taskPanel.rows.length
            ? taskPanel.rows.map((r) =>
                `<div class="row" data-task="${r.taskID}"`
                + ` data-state="${r.taskState}" data-fly="${r.flyshoes ? 1 : 0}"`
                + ` title="${esc(r.desc)}">`
                + `<span${r.color ? ` style="color:${esc(r.color)}"` : ""}>`
                + `${esc(r.name)}</span> ${esc(r.target)}`
                + (r.progress ? ` <b>${esc(r.progress)}</b>` : "")
                + `</div>`).join("")
            : `<div>暂无任务</div>`)
        : `<div>任务未加载: live 进图自动请求 6/1, 回放 fixture 无 sys6。</div>`);
}
taskPanelEl.addEventListener("click", (ev) => {
  const act = ev.target.closest("[data-act]")?.dataset.act;
  if (act === "close") { taskUi.open = false; updateTaskPanel(true); return; }
  if (act === "refresh") {
    try { live?.transport?.session?.requestTasks(); } catch { /* 未进图忽略 */ }
    return;
  }
  const row = ev.target.closest("[data-task]");
  const ses = live?.transport?.session;
  if (!row || !ses) return; // 回放模式点击不发包
  try {
    const sent = ses.conveyTask(Number(row.dataset.task),
      row.dataset.fly === "1" ? CONVEY.FLY : CONVEY.NAME,
      Number(row.dataset.state));
    live.status = sent ? "已发任务传送 6/5" : "任务传送 3s 去重未发";
  } catch (e) { live.status = `任务传送失败: ${e.message}`; }
});

// ---- 队伍面板 (src/team_panel.mjs 纯逻辑, 回放/live 共用) ----
const teamPanelEl = document.getElementById("teampanel");
const teamUi = { open: params.get("team") === "1", signature: "",
  confirmTeam: null }; // ?team=1 直达; 确认开关无回读, 本地维护
let teamPanel = null;
function currentTeam() {
  return replay ? replay.team : (live?.transport?.session?.team ?? null);
}
function toggleTeamPanel() {
  teamUi.open = !teamUi.open;
  updateTeamPanel(true);
}
function updateTeamPanel(force = false) {
  if (!entityScene) { teamPanelEl.hidden = true; teamPanel = null; return; }
  teamPanel = teamPanelStateFor({
    team: currentTeam(), open: teamUi.open,
    selfRoleId: live?.transport?.session?.selectedRoleId ?? null,
    confirmTeam: teamUi.confirmTeam,
  });
  teamPanelEl.hidden = !teamPanel.open;
  if (!teamPanel.open) { teamUi.signature = ""; return; }
  if (!force && teamPanel.signature === teamUi.signature) return;
  teamUi.signature = teamPanel.signature;
  const memberBtns = (r) => (live && !r.isSelf)
    ? ` <button data-act="leader" data-role="${r.roleId}">转让</button>`
      + ` <button data-act="kick" data-role="${r.roleId}">踢出</button>`
    : "";
  teamPanelEl.innerHTML =
    `<div><b>队伍</b> ${esc(teamPanel.summaryText)}`
    + ` <button data-act="refresh">刷新</button>`
    + ` <button data-act="close">关闭(G)</button></div>`
    + (teamPanel.loaded
        ? (teamPanel.rows.length
            ? teamPanel.rows.map((r) =>
                `<div class="row">${esc(r.display)}${memberBtns(r)}</div>`
              ).join("")
              + (live
                  ? `<div><button data-act="leave">退出队伍</button>`
                    + ` <button data-act="destroy">解散队伍</button></div>`
                  : "")
            : `<div>未组队</div>`)
        : `<div>队伍未加载: live 进图自动请求 16/1, 回放 fixture 无 sys16。</div>`)
    + (teamPanel.inviteRows.length
        ? `<div><b>组队邀请</b></div>` + teamPanel.inviteRows.map((r) =>
            `<div class="row">${esc(r.display)}`
            + (live
                ? ` <button data-act="accept" data-role="${r.inviteId}">接受</button>`
                  + ` <button data-act="ignore" data-role="${r.inviteId}">忽略</button>`
                : "")
            + `</div>`).join("")
        : "")
    + (teamPanel.applicationRows.length
        ? `<div><b>入队申请</b></div>` + teamPanel.applicationRows.map((r) =>
            `<div class="row">${esc(r.display)}`
            + (live
                ? ` <button data-act="agree" data-role="${r.roleId}">同意</button>`
                  + ` <button data-act="refuse" data-role="${r.roleId}">拒绝</button>`
                : "")
            + `</div>`).join("")
        : "")
    + `<div><b>附近队伍</b></div>`
    + (teamPanel.nearLoaded
        ? (teamPanel.nearRows.length
            ? teamPanel.nearRows.map((r) =>
                `<div class="row">${esc(r.display)}`
                + (live
                    ? ` <button data-act="apply" data-role="${r.roleId}">申请</button>`
                    : "")
                + `</div>`).join("")
            : `<div>附近暂无队伍</div>`)
        : `<div>未请求 (刷新拉 16/11)</div>`)
    + `<div>自动组队: ${esc(teamPanel.autoTeamText)}`
    + (live ? ` <button data-act="auto">切换</button>` : "")
    + ` 组队确认: ${esc(teamPanel.confirmTeamText)}`
    + (live ? ` <button data-act="confirm">切换</button>` : "")
    + `</div>`
    + (live
        ? `<div><input id="team-invite-name" placeholder="按名字邀请">`
          + ` <button data-act="invite">邀请</button></div>`
        : "");
}
teamPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  const roleId = Number(btn.dataset.role || 0);
  if (act === "close") { teamUi.open = false; updateTeamPanel(true); return; }
  const ses = live?.transport?.session;
  if (!ses) return; // 回放模式点击不发包
  try {
    if (act === "refresh") {
      ses.requestTeam(); ses.requestTeamState(); ses.requestNearTeams();
    } else if (act === "leave") ses.leaveTeam();
    else if (act === "destroy") ses.destroyTeam();
    else if (act === "leader") ses.setTeamLeader(roleId);
    else if (act === "kick") ses.kickTeamMember(roleId);
    else if (act === "apply") ses.applyJoinTeam(roleId);
    else if (act === "agree") ses.replyTeamApplication(roleId, true);
    else if (act === "refuse") ses.replyTeamApplication(roleId, false);
    else if (act === "accept") ses.acceptTeamInvite(roleId);
    else if (act === "ignore") ses.team.removeInvite(roleId);
    else if (act === "auto") ses.setAutoTeam(teamPanel.autoTeam !== 1);
    else if (act === "confirm") {
      teamUi.confirmTeam = !(teamUi.confirmTeam ?? false);
      ses.setTeamNeedConfirm(teamUi.confirmTeam);
    } else if (act === "invite") {
      ses.inviteToTeam(0,
        document.getElementById("team-invite-name")?.value ?? "");
    }
    live.status = `队伍操作 ${act} 已发`;
    updateTeamPanel(true);
  } catch (e) { live.status = `队伍操作失败: ${e.message}`; }
});

// ---- 行会面板 (src/guild_panel.mjs 纯逻辑, 回放/live 共用) ----
const guildPanelEl = document.getElementById("guildpanel");
const guildUi = { open: params.get("guild") === "1", signature: "" };
let guildPanel = null;
function currentGuild() {
  return replay ? replay.guild : (live?.transport?.session?.guild ?? null);
}
function toggleGuildPanel() {
  guildUi.open = !guildUi.open;
  if (guildUi.open && live?.transport?.session) {
    try { live.transport.session.requestGuildInfo(); }
    catch { /* 未进图, 刷新按钮可重试 */ }
  }
  updateGuildPanel(true);
}
function updateGuildPanel(force = false) {
  if (!entityScene) { guildPanelEl.hidden = true; guildPanel = null; return; }
  guildPanel = guildPanelStateFor({
    guild: currentGuild(), open: guildUi.open,
    selfRoleId: live?.transport?.session?.selectedRoleId ?? null,
  });
  guildPanelEl.hidden = !guildPanel.open;
  if (!guildPanel.open) { guildUi.signature = ""; return; }
  if (!force && guildPanel.signature === guildUi.signature) return;
  guildUi.signature = guildPanel.signature;
  const memberBtns = (r) => (live && !r.isSelf)
    ? ` <button data-act="transfer" data-role="${r.roleId}">转让会长</button>`
      + ` <button data-act="kick" data-role="${r.roleId}">踢出</button>`
    : "";
  guildPanelEl.innerHTML =
    `<div><b>行会</b> ${esc(guildPanel.summaryText)}`
    + (guildPanel.guildRed ? ` 红点${guildPanel.guildRed}` : "")
    + ` <button data-act="refresh">刷新</button>`
    + ` <button data-act="close">关闭(Y)</button></div>`
    + (guildPanel.info && guildPanel.inGuild
        ? `<div>公告: ${esc(guildPanel.info.guildNotice || "(无)")}</div>`
          + `<div>会长 ${esc(guildPanel.info.guildLeader)}`
          + ` 资金 ${guildPanel.info.guildMoney}`
          + ` 我的贡献 ${guildPanel.info.memberDevote}</div>`
          + (live ? `<div><button data-act="leave">退出行会</button></div>` : "")
        : "")
    + (!guildPanel.loaded
        ? `<div>行会未加载: live 打开面板请求 10/1, 回放 fixture 无 sys10。</div>`
        : "")
    + (guildPanel.memberRows.length
        ? `<div><b>成员</b></div>` + guildPanel.memberRows.map((r) =>
            `<div class="row">${esc(r.display)}${memberBtns(r)}</div>`
          ).join("")
        : "")
    + (guildPanel.applicationRows.length
        ? `<div><b>入会申请</b></div>`
          + guildPanel.applicationRows.map((r) =>
            `<div class="row">${esc(r.display)}`
            + (live
                ? ` <button data-act="agree" data-role="${r.roleId}">同意</button>`
                  + ` <button data-act="refuse" data-role="${r.roleId}">拒绝</button>`
                : "")
            + `</div>`).join("")
        : "")
    + (guildPanel.buildRows.length
        ? `<div><b>建筑</b> `
          + guildPanel.buildRows.map((r) => esc(r.display)).join(" / ")
          + `</div>`
        : "")
    + `<div><b>行会列表</b></div>`
    + (guildPanel.listLoaded
        ? (guildPanel.guildRows.length
            ? guildPanel.guildRows.map((r) =>
                `<div class="row">${esc(r.display)}`
                + (r.isWar ? " 宣战中" : "")
                + (live && !r.isApply
                    ? ` <button data-act="apply" data-role="${r.guildId}">申请</button>`
                    : "")
                + `</div>`).join("")
            : `<div>暂无行会</div>`)
        : `<div>未请求 (刷新拉 10/3)</div>`)
    + (live && guildPanel.inGuild === false
        ? `<div><input id="guild-create-name" placeholder="行会名">`
          + ` <button data-act="create">创建行会</button></div>`
        : "")
    + (guildPanel.logRows.length
        ? `<div><b>日志</b></div>` + guildPanel.logRows.slice(0, 20)
            .map((r) => `<div class="row">${esc(r.display)}</div>`)
            .join("")
        : "");
}
guildPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  const roleId = Number(btn.dataset.role || 0);
  if (act === "close") { guildUi.open = false; updateGuildPanel(true); return; }
  const ses = live?.transport?.session;
  if (!ses) return; // 回放模式点击不发包
  try {
    if (act === "refresh") {
      ses.requestGuildInfo(); ses.requestGuildMembers();
      ses.requestGuildList(); ses.requestGuildApplications();
      ses.requestGuildBuilds(); ses.requestGuildLog();
      ses.requestGuildWarList();
    } else if (act === "apply") ses.applyJoinGuild(roleId);
    else if (act === "agree") ses.replyGuildApplication(roleId, true);
    else if (act === "refuse") ses.replyGuildApplication(roleId, false);
    else if (act === "kick") ses.kickGuildMember(roleId);
    else if (act === "transfer") ses.transferGuildLeader(roleId);
    else if (act === "leave") ses.leaveGuild();
    else if (act === "create") {
      ses.createGuild(
        document.getElementById("guild-create-name")?.value ?? "");
    }
    live.status = `行会操作 ${act} 已发`;
    updateGuildPanel(true);
  } catch (e) { live.status = `行会操作失败: ${e.message}`; }
});

// ---- 活动面板 (src/activity_panel.mjs 纯逻辑, 回放/live 共用) ----
const activityPanelEl = document.getElementById("activitypanel");
const activityUi = { open: params.get("activity") === "1", signature: "" };
let activityPanel = null;
let activityTablesWired = null;
function currentActivity() {
  return replay ? replay.activity
    : (live?.transport?.session?.activity ?? null);
}
function wireActivityTables() {
  // 配置包异步到达后给回放/live 活动 Store 注入类型查询
  if (!configTables || activityTablesWired === configTables) return;
  activityTablesWired = configTables;
  const providers = {
    confFor: (id) => configTables.activityConf(id),
    buttonColorFor: (id) =>
      configTables.activityView(id)?.buttoncolor ?? null,
  };
  replay?.activity.setConfProviders(providers);
  live?.transport?.session?.setActivityTables(configTables);
}
function toggleActivityPanel() {
  activityUi.open = !activityUi.open;
  updateActivityPanel(true);
}
function updateActivityPanel(force = false) {
  if (!entityScene) { activityPanelEl.hidden = true; activityPanel = null; return; }
  wireActivityTables();
  activityPanel = activityPanelStateFor({
    activity: currentActivity(), open: activityUi.open,
    tables: configTables,
  });
  activityPanelEl.hidden = !activityPanel.open;
  if (!activityPanel.open) { activityUi.signature = ""; return; }
  if (!force && activityPanel.signature === activityUi.signature) return;
  activityUi.signature = activityPanel.signature;
  const rows = (list) => list.map((r) =>
    `<div class="row">${esc(r.display)}`
    + (live ? ` <button data-act="detail" data-role="${r.id}">详情</button>` : "")
    + `</div>`).join("");
  activityPanelEl.innerHTML =
    `<div><b>活动</b> ${esc(activityPanel.summaryText)}`
    + ` <button data-act="refresh">刷新</button>`
    + ` <button data-act="close">关闭(V)</button></div>`
    + (!activityPanel.loaded
        ? `<div>活动未加载: 全量由服务端下发 25/1,25/2, 回放 fixture 无 sys25。</div>`
        : "")
    + (activityPanel.actRows.length
        ? `<div><b>活动列表</b></div>` + rows(activityPanel.actRows) : "")
    + (activityPanel.pRows.length
        ? `<div><b>常驻活动</b></div>` + rows(activityPanel.pRows) : "")
    + (activityPanel.secretScores
        && (activityPanel.secretScores.secret
            || activityPanel.secretScores.words
            || activityPanel.secretScores.materials)
        ? `<div>秘境分数 ${activityPanel.secretScores.secret}/`
          + `${activityPanel.secretScores.words}/`
          + `${activityPanel.secretScores.materials}</div>` : "");
}
activityPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { activityUi.open = false; updateActivityPanel(true); return; }
  const ses = live?.transport?.session;
  if (!ses) return; // 回放模式点击不发包
  try {
    if (act === "refresh") ses.requestActivitySecretScores();
    else if (act === "detail") ses.requestActivity(Number(btn.dataset.role));
    live.status = `活动操作 ${act} 已发`;
    updateActivityPanel(true);
  } catch (e) { live.status = `活动操作失败: ${e.message}`; }
});

// ---- 好友面板 (src/friend_panel.mjs 纯逻辑, 回放/live 共用) ----
const friendPanelEl = document.getElementById("friendpanel");
const friendUi = { open: params.get("friend") === "1", signature: "" };
let friendPanel = null;
function currentFriends() {
  return replay ? replay.friends
    : (live?.transport?.session?.friends ?? null);
}
function toggleFriendPanel() {
  friendUi.open = !friendUi.open;
  if (friendUi.open) refreshFriendLists();
  updateFriendPanel(true);
}
function refreshFriendLists() {
  const ses = live?.transport?.session;
  if (!ses) return; // 回放模式不发包
  try {
    ses.requestFriendList(1); ses.requestFriendList(3);
    ses.requestFriendList(2); ses.requestFriendReport();
  } catch { /* 未进图时打开面板不崩页 */ }
}
function updateFriendPanel(force = false) {
  if (!entityScene) { friendPanelEl.hidden = true; friendPanel = null; return; }
  friendPanel = friendPanelStateFor({
    friends: currentFriends(), open: friendUi.open,
  });
  friendPanelEl.hidden = !friendPanel.open;
  if (!friendPanel.open) { friendUi.signature = ""; return; }
  if (!force && friendPanel.signature === friendUi.signature) return;
  friendUi.signature = friendPanel.signature;
  const delRows = (list, type) => list.map((r) =>
    `<div class="row">${esc(r.display)}`
    + (live ? ` <button data-act="del" data-type="${type}" data-role="${r.roleId}">删除</button>` : "")
    + `</div>`).join("");
  const applyRows = friendPanel.applicationRows.map((r) =>
    `<div class="row">${esc(r.display)}`
    + (live ? ` <button data-act="agree" data-role="${r.roleId}">同意</button>`
      + ` <button data-act="reject" data-role="${r.roleId}">拒绝</button>` : "")
    + `</div>`).join("");
  friendPanelEl.innerHTML =
    `<div><b>好友</b> ${esc(friendPanel.summaryText)}`
    + ` <button data-act="refresh">刷新</button>`
    + ` <button data-act="close">关闭(O)</button></div>`
    + (!friendPanel.loaded
        ? `<div>好友未加载: 41/3 由服务端下发或打开面板拉取。</div>` : "")
    + (live ? `<div><input id="friend-name" placeholder="按名字添加">`
      + ` <button data-act="add-friend">加好友</button>`
      + ` <button data-act="add-concern">加关注</button>`
      + ` <button data-act="add-black">加黑名单</button></div>` : "")
    + (friendPanel.friendRows.length
        ? `<div><b>好友</b></div>` + delRows(friendPanel.friendRows, 1) : "")
    + (friendPanel.concernRows.length
        ? `<div><b>关注</b></div>` + delRows(friendPanel.concernRows, 3) : "")
    + (friendPanel.blackRows.length
        ? `<div><b>黑名单</b></div>` + delRows(friendPanel.blackRows, 2) : "")
    + (friendPanel.applicationRows.length
        ? `<div><b>申请</b>`
          + (live ? ` <button data-act="accept-all">全部接受</button>` : "")
          + `</div>` + applyRows : "")
    + (friendPanel.reportRows.length
        ? `<div><b>仇人</b></div>` + friendPanel.reportRows.map((r) =>
            `<div class="row">${esc(r.display)}</div>`).join("") : "");
}
friendPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { friendUi.open = false; updateFriendPanel(true); return; }
  const ses = live?.transport?.session;
  if (!ses) return; // 回放模式点击不发包
  try {
    if (act === "refresh") refreshFriendLists();
    else if (act === "del")
      ses.deleteFriend(Number(btn.dataset.type), Number(btn.dataset.role));
    else if (act === "agree")
      ses.replyFriendApplication(Number(btn.dataset.role), true);
    else if (act === "reject")
      ses.replyFriendApplication(Number(btn.dataset.role), false);
    else if (act === "accept-all") ses.acceptAllFriendApplications();
    else if (act.startsWith("add-")) {
      const name = document.getElementById("friend-name")?.value ?? "";
      if (act === "add-friend") ses.addFriend(0, name);
      else if (act === "add-concern") ses.addConcern(0, name);
      else ses.addBlackList(0, name);
    }
    live.status = `好友操作 ${act} 已发`;
    updateFriendPanel(true);
  } catch (e) { live.status = `好友操作失败: ${e.message}`; }
});

// ---- 邮件面板 (src/mail_panel.mjs 纯逻辑, 回放/live 共用) ----
const mailPanelEl = document.getElementById("mailpanel");
const mailUi = { open: params.get("mail") === "1", signature: "",
                 selectedId: null };
let mailPanel = null;
function currentMail() {
  return replay ? replay.mail
    : (live?.transport?.session?.mail ?? null);
}
function toggleMailPanel() {
  mailUi.open = !mailUi.open;
  if (mailUi.open) {
    // 旧 MailView.open 不拉列表 (服务端进图下发), 只自动
    // 选中最新一封标已读 + >120 清理; 回放不发包。
    const ses = live?.transport?.session;
    const first = currentMail()?.sorted()[0];
    if (first) mailUi.selectedId = first.id;
    if (ses && first) {
      try { ses.readMail(first.id); ses.cleanupOverflowMails(); }
      catch { /* 未进图时打开面板不崩页 */ }
    }
  }
  updateMailPanel(true);
}
function updateMailPanel(force = false) {
  if (!entityScene) { mailPanelEl.hidden = true; mailPanel = null; return; }
  mailPanel = mailPanelStateFor({
    mail: currentMail(), open: mailUi.open,
    selectedId: mailUi.selectedId,
  });
  mailPanelEl.hidden = !mailPanel.open;
  if (!mailPanel.open) { mailUi.signature = ""; return; }
  if (!force && mailPanel.signature === mailUi.signature) return;
  mailUi.signature = mailPanel.signature;
  const sel = mailPanel.selected;
  mailPanelEl.innerHTML =
    `<div><b>邮件</b> ${esc(mailPanel.summaryText)}`
    + ` <button data-act="close">关闭(M)</button></div>`
    + (!mailPanel.loaded
        ? `<div>邮件未加载: 50/1 由服务端进图下发。</div>` : "")
    + (live ? `<div><button data-act="claim-all">一键领取</button>`
      + ` <button data-act="delete-completed">删除已完成</button></div>`
      : "")
    + mailPanel.rows.map((r) =>
        `<div class="row" data-act="select" data-id="${r.id}"`
        + ` style="cursor:pointer${sel?.id === r.id
            ? ";background:rgba(255,255,255,.12)" : ""}">`
        + `${esc(r.display)}`
        + (live && r.canClaim
            ? ` <button data-act="claim" data-id="${r.id}">领取</button>`
            : "")
        + (live
            ? ` <button data-act="delete" data-id="${r.id}">删除</button>`
            : "")
        + `</div>`).join("")
    + (sel ? `<div><b>${esc(sel.title)}</b> ${esc(sel.timeText)}`
        + ` ${esc(sel.stateLabel)}</div>`
        + `<div>${esc(sel.content)}</div>`
        + sel.items.map((it) =>
            `<div class="row">附件 ${esc(it.display)}</div>`).join("")
        : "");
}
mailPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { mailUi.open = false; updateMailPanel(true); return; }
  const id = Number(btn.dataset.id);
  if (act === "select") mailUi.selectedId = id;
  const ses = live?.transport?.session;
  if (!ses) { updateMailPanel(true); return; } // 回放点击不发包
  try {
    if (act === "select") ses.readMail(id);
    else if (act === "claim") ses.claimMailAttach(id);
    else if (act === "delete") ses.deleteMail(id);
    else if (act === "claim-all") ses.claimAllMailAttach();
    else if (act === "delete-completed") ses.deleteCompletedMails();
    live.status = `邮件操作 ${act} 已发`;
    updateMailPanel(true);
  } catch (e) { live.status = `邮件操作失败: ${e.message}`; }
});

// ---- 称号面板 (src/title_panel.mjs 纯逻辑, 回放/live 共用) ----
const titlePanelEl = document.getElementById("titlepanel");
const titleUi = { open: params.get("title") === "1", signature: "",
                  selected: null };
let titlePanel = null;
let titleTablesWired = null;
function currentTitles() {
  return replay ? replay.titles
    : (live?.transport?.session?.titles ?? null);
}
function wireTitleTables() {
  // 配置包异步到达后给回放/live 称号 Store 注入过滤查询
  if (!configTables || titleTablesWired === configTables) return;
  titleTablesWired = configTables;
  replay?.titles.setConfProviders({
    confFor: (track, id) => configTables.titleRow(id, track),
  });
  live?.transport?.session?.setTitleTables(configTables);
}
function wornTitleIds() {
  const ses = live?.transport?.session;
  if (ses) return { title: ses.wornTitleId,
                    custom: ses.wornCustomTitleId };
  const self = replay?.store?.self;
  return {
    title: self?.props.get(PROP.AP_ACTOR_HEAD_TITLE) ?? 0,
    custom: self?.props.get(PROP.PROP_ACTOR_CURCUSTOMTITLE) ?? 0,
  };
}
function toggleTitlePanel() {
  titleUi.open = !titleUi.open;
  if (titleUi.open) {
    // 旧 TitleView/TitleView2.init 打开即拉双轨列表
    const ses = live?.transport?.session;
    if (ses) {
      try { ses.requestTitles(); ses.requestCustomTitles(); }
      catch { /* 未进图时打开面板不崩页 */ }
    }
  }
  updateTitlePanel(true);
}
function updateTitlePanel(force = false) {
  if (!entityScene) { titlePanelEl.hidden = true; titlePanel = null; return; }
  wireTitleTables();
  titlePanel = titlePanelStateFor({
    titles: currentTitles(), tables: configTables,
    open: titleUi.open, worn: wornTitleIds(),
    selected: titleUi.selected,
  });
  titlePanelEl.hidden = !titlePanel.open;
  if (!titlePanel.open) { titleUi.signature = ""; return; }
  if (!force && titlePanel.signature === titleUi.signature) return;
  titleUi.signature = titlePanel.signature;
  const sel = titlePanel.selected;
  titlePanelEl.innerHTML =
    `<div><b>称号</b> ${esc(titlePanel.summaryText)}`
    + ` <button data-act="close">关闭(N)</button></div>`
    + (!titlePanel.loaded
        ? `<div>称号未加载: 打开面板拉 54/1+54/3 列表。</div>` : "")
    + titlePanel.sections.map((sec) =>
        `<div><b>${esc(sec.label)}</b></div>`
        + (sec.rows.length ? sec.rows.map((r) =>
            `<div class="row" data-act="select" data-track="${r.track}"`
            + ` data-id="${r.titleId}" style="cursor:pointer`
            + `${sel?.track === r.track && sel?.titleId === r.titleId
                ? ";background:rgba(255,255,255,.12)" : ""}">`
            + `${esc(r.display)}`
            + (live && !r.worn
                ? ` <button data-act="wear" data-track="${r.track}"`
                  + ` data-id="${r.titleId}">佩戴</button>` : "")
            + (live && r.worn
                ? ` <button data-act="unwear" data-track="${r.track}"`
                  + `>卸下</button>` : "")
            + `</div>`).join("")
          : `<div>${sec.loaded ? "暂无" : "未加载"}</div>`)).join("")
    + (sel ? `<div><b>${esc(sel.name)}</b> ${esc(sel.validity)}`
        + `${sel.worn ? " 佩戴中" : ""}</div>`
        + (sel.desc ? `<div>${esc(sel.desc)}</div>` : "")
        + (sel.attr.length
            ? `<div>属性 ${sel.attr.map((a) =>
                `${a.type}:${a.value}`).join(" ")}</div>` : "")
        : "");
}
titlePanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { titleUi.open = false; updateTitlePanel(true); return; }
  const track = btn.dataset.track;
  const id = Number(btn.dataset.id);
  if (act === "select") titleUi.selected = { track, titleId: id };
  const ses = live?.transport?.session;
  if (!ses) { updateTitlePanel(true); return; } // 回放点击不发包
  try {
    if (act === "wear") {
      if (track === "custom") ses.wearCustomTitle(id);
      else ses.wearTitle(id);
    } else if (act === "unwear") {
      if (track === "custom") ses.wearCustomTitle(0);
      else ses.wearTitle(0);
    }
    if (act === "wear" || act === "unwear")
      live.status = `称号操作 ${act} 已发`;
    updateTitlePanel(true);
  } catch (e) { live.status = `称号操作失败: ${e.message}`; }
});

// ---- 时装面板 (src/fashion_panel.mjs 纯逻辑, 回放/live 共用) ----
const fashionPanelEl = document.getElementById("fashionpanel");
const fashionUi = { open: params.get("fashion") === "1",
                    signature: "", selectedId: null };
let fashionPanel = null;
let fashionTablesWired = null;
function currentFashions() {
  return replay ? replay.fashions
    : (live?.transport?.session?.fashions ?? null);
}
function wireFashionTables() {
  // 配置包异步到达后给回放/live 时装 Store 注入 cover 查询
  if (!configTables || fashionTablesWired === configTables) return;
  fashionTablesWired = configTables;
  replay?.fashions.setConfProviders({
    typeFor: (id) => configTables.fashionRow(id)?.type ?? null,
    cover: configTables.fashionCover,
  });
  live?.transport?.session?.setFashionTables(configTables);
}
function toggleFashionPanel() {
  fashionUi.open = !fashionUi.open;
  if (fashionUi.open) {
    // 旧 FashionNewView.init 打开即拉 51/1 列表
    const ses = live?.transport?.session;
    if (ses) {
      try { ses.requestFashions(); }
      catch { /* 未进图时打开面板不崩页 */ }
    }
  }
  updateFashionPanel(true);
}
function updateFashionPanel(force = false) {
  if (!entityScene) { fashionPanelEl.hidden = true; fashionPanel = null; return; }
  wireFashionTables();
  fashionPanel = fashionPanelStateFor({
    fashions: currentFashions(), tables: configTables,
    open: fashionUi.open, selectedId: fashionUi.selectedId,
  });
  fashionPanelEl.hidden = !fashionPanel.open;
  if (!fashionPanel.open) { fashionUi.signature = ""; return; }
  if (!force && fashionPanel.signature === fashionUi.signature) return;
  fashionUi.signature = fashionPanel.signature;
  const sel = fashionPanel.selected;
  fashionPanelEl.innerHTML =
    `<div><b>时装</b> ${esc(fashionPanel.summaryText)}`
    + ` <button data-act="close">关闭(P)</button></div>`
    + (!fashionPanel.loaded
        ? `<div>时装未加载: 打开面板拉 51/1 列表。</div>` : "")
    + fashionPanel.sections.map((sec) =>
        `<div><b>${esc(sec.label)}</b></div>`
        + (sec.rows.length ? sec.rows.map((r) =>
            `<div class="row" data-act="select" data-id="${r.id}"`
            + ` style="cursor:pointer`
            + `${sel?.id === r.id
                ? ";background:rgba(255,255,255,.12)" : ""}">`
            + `${esc(r.display)}`
            + (live && !r.owned
                ? ` <button data-act="activate" data-id="${r.id}">激活</button>` : "")
            + (live && r.owned && !r.worn
                ? ` <button data-act="wear" data-id="${r.id}">佩戴</button>` : "")
            + (live && r.worn
                ? ` <button data-act="unwear" data-id="${r.id}">卸下</button>` : "")
            + (live && r.owned
                ? ` <button data-act="upgrade" data-id="${r.id}">升级</button>` : "")
            + `</div>`).join("")
          : `<div>暂无</div>`)).join("")
    + (sel ? `<div><b>${esc(sel.name)}</b>`
        + `${sel.owned ? ` Lv${sel.lv}` : " 未激活"}`
        + `${sel.maxLv != null ? `/${sel.maxLv}` : ""}`
        + `${sel.worn ? " 佩戴中" : ""}</div>`
        + (sel.attr.length
            ? `<div>属性 ${sel.attr.map((a) =>
                `${a.type}:${a.value}`).join(" ")}</div>` : "")
        + (!sel.owned && sel.consume.length
            ? `<div>激活消耗 ${sel.consume.map((c) =>
                `${c.type}:${c.id}x${c.count}`).join(" ")}</div>` : "")
        + (sel.owned && sel.nextConsume
            ? `<div>升级消耗 ${sel.nextConsume.map((c) =>
                `${c.type}:${c.id}x${c.count}`).join(" ")}</div>` : "")
        : "");
}
fashionPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { fashionUi.open = false; updateFashionPanel(true); return; }
  const id = Number(btn.dataset.id);
  if (act === "select") fashionUi.selectedId = id;
  const ses = live?.transport?.session;
  if (!ses) { updateFashionPanel(true); return; } // 回放点击不发包
  try {
    if (act === "activate") ses.activateFashion(id);
    else if (act === "wear") ses.setFashionWear(id, 1);
    else if (act === "unwear") ses.setFashionWear(id, 0);
    else if (act === "upgrade") ses.upgradeFashion(id);
    if (act !== "select") live.status = `时装操作 ${act} 已发`;
    updateFashionPanel(true);
  } catch (e) { live.status = `时装操作失败: ${e.message}`; }
});

// ---- 兵魂面板 (src/soldier_soul_panel.mjs 纯逻辑, 回放/live 共用) ----
const soulPanelEl = document.getElementById("soulpanel");
const soulUi = { open: params.get("soul") === "1",
                 signature: "", selectedId: null };
let soulPanel = null;
let soulTablesWired = null;
function currentSouls() {
  return replay ? replay.soldierSouls
    : (live?.transport?.session?.soldierSouls ?? null);
}
function wireSoulTables() {
  // 配置包异步到达后给回放/live 兵魂 Store 注入 limitMsg 查询
  if (!configTables || soulTablesWired === configTables) return;
  soulTablesWired = configTables;
  replay?.soldierSouls.setConfProviders({
    limitMsgFor: (kind, id, value) =>
      configTables.soulLimitMsg(kind, id, value),
  });
  live?.transport?.session?.setSoldierSoulTables(configTables);
}
function toggleSoulPanel() {
  soulUi.open = !soulUi.open;
  if (soulUi.open) {
    // 旧 SoldierSoulWin 打开即拉 58/1 列表
    const ses = live?.transport?.session;
    if (ses) {
      try { ses.requestSoldierSouls(); }
      catch { /* 未进图时打开面板不崩页 */ }
    }
  }
  updateSoulPanel(true);
}
const soulCostText = (cost) => (cost ?? [])
  .map((c) => `${c.type}:${c.id}x${c.count}`).join(" ");
const soulAttrText = (attrs) => (attrs ?? [])
  .map((a) => `${a.type}:${a.value}`).join(" ");
function updateSoulPanel(force = false) {
  if (!entityScene) { soulPanelEl.hidden = true; soulPanel = null; return; }
  wireSoulTables();
  soulPanel = soldierSoulPanelStateFor({
    souls: currentSouls(), tables: configTables,
    open: soulUi.open, selectedId: soulUi.selectedId,
  });
  soulPanelEl.hidden = !soulPanel.open;
  if (!soulPanel.open) { soulUi.signature = ""; return; }
  if (!force && soulPanel.signature === soulUi.signature) return;
  soulUi.signature = soulPanel.signature;
  const sel = soulPanel.selected;
  soulPanelEl.innerHTML =
    `<div><b>兵魂</b> ${esc(soulPanel.summaryText)}`
    + ` <button data-act="close">关闭(U)</button></div>`
    + (!soulPanel.loaded
        ? `<div>兵魂未加载: 打开面板拉 58/1 列表。</div>` : "")
    + (soulPanel.rows.length ? soulPanel.rows.map((r) =>
        `<div class="row" data-act="select" data-id="${r.id}"`
        + ` style="cursor:pointer`
        + `${sel?.id === r.id
            ? ";background:rgba(255,255,255,.12)" : ""}">`
        + `${esc(r.display)}`
        + (live && r.owned
            ? ` <button data-act="order" data-id="${r.id}">升阶</button>`
              + ` <button data-act="star" data-id="${r.id}">升星</button>`
              + ` <button data-act="level" data-id="${r.id}">升级</button>`
              + ` <button data-act="refine" data-id="${r.id}">洗炼</button>`
            : "")
        + (live && r.hasPendingRefine
            ? ` <button data-act="replace" data-id="${r.id}">替换</button>`
            : "")
        + `</div>`).join("")
      : `<div>暂无</div>`)
    + (sel ? `<div><b>${esc(sel.name)}</b>`
        + `${sel.owned
            ? ` ${sel.order}阶/${sel.maxOrder ?? "?"}`
              + ` ${sel.star}星/${sel.maxStar ?? "?"}`
              + ` ${sel.lv}级/${sel.maxLevel ?? "?"}`
            : " 无数据"}</div>`
        + (sel.nextOrder
            ? `<div>下一阶消耗 ${esc(soulCostText(sel.nextOrder.cost))}</div>`
            : "")
        + (sel.nextStar
            ? `<div>下一星消耗 ${esc(soulCostText(sel.nextStar.consume))}`
              + `${sel.nextStar.limitMsg
                  ? ` ${esc(sel.nextStar.limitMsg)}` : ""}</div>`
            : "")
        + (sel.nextLevel
            ? `<div>下一级消耗 ${esc(soulCostText(sel.nextLevel.cost))}</div>`
            : "")
        + (sel.topLineAttrs.attrs.length
            ? `<div>洗炼属性 ${esc(soulAttrText(sel.topLineAttrs.attrs))}</div>`
            : "")
        + (sel.hasPendingRefine
            ? `<div>待替换 ${esc(soulAttrText(sel.refineAttrs.attrs))}</div>`
            : "")
        : "");
}
soulPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { soulUi.open = false; updateSoulPanel(true); return; }
  const id = Number(btn.dataset.id);
  if (act === "select") soulUi.selectedId = id;
  const ses = live?.transport?.session;
  if (!ses) { updateSoulPanel(true); return; } // 回放点击不发包
  try {
    if (act === "order") ses.upgradeSoldierSoulOrder(id);
    else if (act === "star") ses.upgradeSoldierSoulStar(id);
    else if (act === "level") ses.upgradeSoldierSoulLevel(id);
    else if (act === "refine") ses.refineSoldierSoul(id);
    else if (act === "replace") ses.replaceSoldierSoulRefine(id);
    if (act !== "select") live.status = `兵魂操作 ${act} 已发`;
    updateSoulPanel(true);
  } catch (e) { live.status = `兵魂操作失败: ${e.message}`; }
});

// ---- 成就面板 (src/achievement_panel.mjs 纯逻辑, 回放/live 共用) ----
const achievePanelEl = document.getElementById("achievepanel");
const achieveUi = { open: params.get("achieve") === "1",
                    signature: "", page: null, selectedId: null };
let achievePanel = null;
let achieveTablesWired = null;
function currentAchievements() {
  return replay ? replay.achievements
    : (live?.transport?.session?.achievements ?? null);
}
function wireAchieveTables() {
  // 配置包异步到达后给回放/live 成就 Store 注入成就名查询
  if (!configTables || achieveTablesWired === configTables) return;
  achieveTablesWired = configTables;
  replay?.achievements.setConfProviders({
    achieveNameFor: (id) => configTables.achieveConf(id)?.name ?? null,
  });
  live?.transport?.session?.setAchievementTables(configTables);
}
function toggleAchievePanel() {
  achieveUi.open = !achieveUi.open;
  if (achieveUi.open) {
    // 旧 AchievementView 打开即拉当前页 28/1
    const ses = live?.transport?.session;
    if (ses) {
      try {
        ses.requestAchievementList(
          achieveUi.page ?? configTables?.achievePageRows()[0]?.id ?? 1);
      } catch { /* 未进图时打开面板不崩页 */ }
    }
  }
  updateAchievePanel(true);
}
const achieveAwardText = (award) => (award ?? [])
  .map((a) => `${a.type}:${a.id}x${a.count}`).join(" ");
function updateAchievePanel(force = false) {
  if (!entityScene) { achievePanelEl.hidden = true; achievePanel = null; return; }
  wireAchieveTables();
  achievePanel = achievementPanelStateFor({
    achievements: currentAchievements(), tables: configTables,
    open: achieveUi.open, page: achieveUi.page,
    selectedId: achieveUi.selectedId,
  });
  achievePanelEl.hidden = !achievePanel.open;
  if (!achievePanel.open) { achieveUi.signature = ""; return; }
  if (!force && achievePanel.signature === achieveUi.signature) return;
  achieveUi.signature = achievePanel.signature;
  const sel = achievePanel.selected, medal = achievePanel.medal;
  achievePanelEl.innerHTML =
    `<div><b>成就</b> ${esc(achievePanel.summaryText)}`
    + ` <button data-act="close">关闭(K)</button></div>`
    + (achievePanel.pages.length
        ? `<div>` + achievePanel.pages.map((pg) =>
            `<button data-act="page" data-id="${pg.id}"`
            + `${achievePanel.activePage === pg.id
                ? ` style="font-weight:bold"` : ""}>`
            + `${esc(pg.name)}${pg.red ? " ●" : ""}</button>`).join(" ")
          + `</div>` : "")
    + (!achievePanel.loaded
        ? `<div>成就未加载: 打开面板拉 28/1 当前页列表`
          + ` (红点由服务端下发 28/3)。</div>`
        : achievePanel.stalePage
          ? `<div>该页未拉取 (列表只含最近一页), 点页签拉取。</div>`
          : "")
    + (achievePanel.rows.length ? achievePanel.rows.map((r) =>
        `<div class="row" data-act="select" data-id="${r.id}"`
        + ` style="cursor:pointer`
        + `${sel?.id === r.id
            ? ";background:rgba(255,255,255,.12)" : ""}">`
        + `${esc(r.display)}`
        + (live && r.claimable
            ? ` <button data-act="claim" data-id="${r.id}">领取</button>`
            : "")
        + `</div>`).join("")
      : achievePanel.loaded && !achievePanel.stalePage
        ? `<div>本页暂无</div>` : "")
    + (sel ? `<div><b>${esc(sel.name)}</b>`
        + `${sel.achievement ? ` ${esc(sel.achievement)}` : ""}</div>`
        + (sel.award.length
            ? `<div>奖励 ${esc(achieveAwardText(sel.award))}</div>` : "")
        : "")
    + `<div><b>勋章</b> ${medal.loaded
        ? `${medal.level}级`
          + (medal.view?.medalName
              ? ` ${esc(medal.view.medalName)}` : "")
          + (medal.view?.isMax ? " 已满级"
              : medal.view?.nextmedalName
                ? ` 下一 ${esc(medal.view.nextmedalName)}` : "")
        : "未加载"}`
    + (live
        ? ` <button data-act="medal">勋章数据</button>`
          + ` <button data-act="medalup">升级勋章</button>` : "")
    + `</div>`
    + (medal.conditions.length ? medal.conditions.map((c) =>
        `<div class="row">${esc(c.display)}</div>`).join("") : "");
}
achievePanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { achieveUi.open = false; updateAchievePanel(true); return; }
  const id = Number(btn.dataset.id);
  if (act === "select") achieveUi.selectedId = id;
  if (act === "page") achieveUi.page = id;
  const ses = live?.transport?.session;
  if (!ses) { updateAchievePanel(true); return; } // 回放点击不发包
  try {
    if (act === "page") ses.requestAchievementList(id);
    else if (act === "claim") ses.claimAchievementGift(id);
    else if (act === "medal") ses.requestMedalData();
    else if (act === "medalup") ses.upgradeMedal();
    if (act !== "select") live.status = `成就操作 ${act} 已发`;
    updateAchievePanel(true);
  } catch (e) { live.status = `成就操作失败: ${e.message}`; }
});

// ---- 商店面板 (src/shop_panel.mjs 纯逻辑, 回放/live 共用) ----
const shopPanelEl = document.getElementById("shoppanel");
const shopUi = { open: params.get("shop") === "1",
                 signature: "", shopType: null,
                 shopSmallType: null, selectedId: null };
let shopPanel = null;
let shopTablesWired = null;
function currentShop() {
  return replay ? replay.shop
    : (live?.transport?.session?.shop ?? null);
}
function wireShopTables() {
  // 配置包异步到达后给回放/live 商店 Store 注入配置行查询
  if (!configTables || shopTablesWired === configTables) return;
  shopTablesWired = configTables;
  replay?.shop.setConfProviders({
    shopRowFor: (type, small, id) =>
      configTables.shopRow(type, small, id),
  });
  live?.transport?.session?.setShopTables(configTables);
}
function pullShopList() {
  const ses = live?.transport?.session;
  if (!ses) return;
  try {
    ses.requestShopList(shopUi.shopType ?? 1,
                        shopUi.shopSmallType ?? 1);
  } catch { /* 未进图时打开面板不崩页 */ }
}
function toggleShopPanel() {
  shopUi.open = !shopUi.open;
  // 旧 ShopView 打开即拉当前类型/页签 12/1
  if (shopUi.open) pullShopList();
  updateShopPanel(true);
}
function updateShopPanel(force = false) {
  if (!entityScene) { shopPanelEl.hidden = true; shopPanel = null; return; }
  wireShopTables();
  shopPanel = shopPanelStateFor({
    shop: currentShop(), tables: configTables,
    open: shopUi.open, shopType: shopUi.shopType,
    shopSmallType: shopUi.shopSmallType,
    selectedId: shopUi.selectedId,
    guildLevel: entityScene.store.self?.props
      .get(PROP.PROP_GUILD_LEVEL) ?? 0,
  });
  shopPanelEl.hidden = !shopPanel.open;
  if (!shopPanel.open) { shopUi.signature = ""; return; }
  if (!force && shopPanel.signature === shopUi.signature) return;
  shopUi.signature = shopPanel.signature;
  const sel = shopPanel.selected;
  shopPanelEl.innerHTML =
    `<div><b>商店</b> ${esc(shopPanel.summaryText)}`
    + ` <button data-act="close">关闭(I)</button></div>`
    + (shopPanel.types.length
        ? `<div>` + shopPanel.types.map((t) =>
            `<button data-act="type" data-id="${t.type}"`
            + `${shopPanel.activeType === t.type
                ? ` style="font-weight:bold"` : ""}>`
            + `${esc(t.name)}</button>`).join(" ")
          + `</div>` : "")
    + (shopPanel.tabs.length
        ? `<div>` + shopPanel.tabs.map((t) =>
            `<button data-act="tab" data-id="${t.tab}"`
            + `${shopPanel.activeTab === t.tab
                ? ` style="font-weight:bold"` : ""}>`
            + `${esc(t.name)}</button>`).join(" ")
          + `</div>` : "")
    + (!shopPanel.loaded
        ? `<div>商店未加载: 打开面板拉 12/1 当前页签列表。</div>`
        : shopPanel.stale
          ? `<div>该页未拉取 (列表只含最近一页), 点页签拉取。</div>`
          : "")
    + (shopPanel.rows.length ? shopPanel.rows.map((r) =>
        `<div class="row" data-act="select" data-id="${r.shopId}"`
        + ` style="cursor:pointer`
        + `${sel?.shopId === r.shopId
            ? ";background:rgba(255,255,255,.12)" : ""}">`
        + `${esc(r.display)}`
        + (live && r.buyable
            ? ` <button data-act="buy" data-id="${r.shopId}">购买</button>`
            : "")
        + `</div>`).join("")
      : shopPanel.loaded && !shopPanel.stale
        ? `<div>本页暂无</div>` : "")
    + (sel ? `<div><b>${esc(sel.name)}</b>`
        + `${sel.priceCount != null
            ? ` ${sel.priceCount}${esc(sel.priceName ?? "")}` : ""}`
        + `${sel.batchbuy
            ? ` 可批量(上限${sel.maxBatchBuy ?? "?"})` : ""}`
        + `</div>` : "")
    + (shopPanel.lastBuy
        ? `<div>上次购买 shopId=${shopPanel.lastBuy.shopId}`
          + ` flag=${shopPanel.lastBuy.flag}`
          + ` 已购${shopPanel.lastBuy.buyCountNum}`
          + `/${shopPanel.lastBuy.buyLimitNum}</div>` : "");
}
shopPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { shopUi.open = false; updateShopPanel(true); return; }
  const id = Number(btn.dataset.id);
  if (act === "select") shopUi.selectedId = id;
  if (act === "type") {
    shopUi.shopType = id; shopUi.shopSmallType = null;
    shopUi.selectedId = null;
  }
  if (act === "tab") { shopUi.shopSmallType = id; shopUi.selectedId = null; }
  const ses = live?.transport?.session;
  if (!ses) { updateShopPanel(true); return; } // 回放点击不发包
  try {
    if (act === "type" || act === "tab") {
      // 切类型默认首个页签 (旧 ShopView 打开取首个页签)
      if (act === "type")
        shopUi.shopSmallType =
          configTables?.shopTagRows(id)[0]?.Tabshop ?? 1;
      ses.requestShopList(shopUi.shopType ?? 1,
                          shopUi.shopSmallType ?? 1);
    } else if (act === "buy") {
      ses.buyShop(shopPanel.activeType, shopPanel.activeTab, id);
    }
    if (act !== "select") live.status = `商店操作 ${act} 已发`;
    updateShopPanel(true);
  } catch (e) { live.status = `商店操作失败: ${e.message}`; }
});

// ---- 转生/经脉面板 (src/circle_panel.mjs 纯逻辑, 回放/live 共用) ----
const circlePanelEl = document.getElementById("circlepanel");
const circleUi = { open: params.get("circle") === "1",
                   signature: "" };
let circlePanel = null;
let circleTablesWired = null;
function currentCircle() {
  return replay ? replay.circle
    : (live?.transport?.session?.circle ?? null);
}
function circleBag() {
  return replay ? replay.bag
    : (live?.transport?.session?.bag ?? null);
}
function wireCircleTables() {
  // 配置包异步到达后给回放/live 转生 Store 注入配置查询
  if (!configTables || circleTablesWired === configTables) return;
  circleTablesWired = configTables;
  const conf = {
    exchangeRows: () => configTables.exchangeConfRows(),
    meridiansRow: (lv) => configTables.meridiansRow(lv),
    meridiansRows: () => configTables.meridiansConfRows(),
    meridiansLimit: () => configTables.meridiansLimit(),
    circleLevelRow: (lv) => configTables.circleLevelRow(lv),
  };
  replay?.circle.setConfProviders(conf);
  live?.transport?.session?.setCircleTables(configTables);
}
function pullExchangeList() {
  const ses = live?.transport?.session;
  if (!ses) return;
  try { ses.requestExchangeList(); }
  catch { /* 未进图时打开面板不崩页 */ }
}
function toggleCirclePanel() {
  circleUi.open = !circleUi.open;
  // 旧 RoleExchangView 打开即拉兑换次数 11/1
  if (circleUi.open) pullExchangeList();
  updateCirclePanel(true);
}
function updateCirclePanel(force = false) {
  if (!entityScene) { circlePanelEl.hidden = true; circlePanel = null; return; }
  wireCircleTables();
  const props = entityScene.store.self?.props;
  const prop = (id) => props?.get(id) ?? null;
  // 余额同旧 ZAJw.MPDpiB: 0 物品背包数/1 金币/
  // 2 绑定金币/3 绑定元宝/4 元宝/5 经验 (L/H 合成);
  // 其余 type 无接线返回 null 不冒充
  const exp = props
    ? Number((BigInt(prop(PROP.AP_EXP_H) ?? 0) << 32n)
        | BigInt((prop(PROP.AP_EXP_L) ?? 0) >>> 0))
    : null;
  const balanceFor = (type, id) => {
    if (!props) return null;
    if (type === 0)
      return circleBag()?.countByItemId.get(id) ?? 0;
    if (type === 1) return prop(PROP.AP_NOT_BIND_COIN);
    if (type === 2) return prop(PROP.AP_BIND_COIN);
    if (type === 3) return prop(PROP.AP_BIND_YUANBAO);
    if (type === 4) return prop(PROP.AP_NOT_BIND_YUANBAO);
    if (type === 5) return exp;
    return null;
  };
  circlePanel = circlePanelStateFor({
    circle: currentCircle(), tables: configTables,
    open: circleUi.open,
    circleLv: prop(PROP.AP_ACTOR_CIRCLE),
    level: prop(PROP.AP_LEVEL),
    meridiansLv: prop(PROP.PROP_MERIDIANS_LEVEL),
    // sectionOpenDay/systemOpen 走 sys26 全局
    // (26/28 开服天数 + SystemOpen[8] 经脉开放
    // 判定; 未下发/未注入透出 null 不冒充)
    sectionOpenDay: currentGlobal()?.loaded[28]
      ? currentGlobal().sectionOpenDay : null,
    systemOpen: (() => {
      wireGlobalTables();
      const g = currentGlobal();
      const state = g?.isOpenSystemById(8, {
        level: prop(PROP.AP_LEVEL),
        circle: prop(PROP.AP_ACTOR_CIRCLE),
        sectionOpenDay: g.loaded[28]
          ? g.sectionOpenDay : null });
      return state == null ? null : !!state;
    })(),
    exp, recycleIntegral: prop(PROP.PROP_RECYCLE_INTEGRAL),
    itemCountFor: (id) =>
      circleBag()?.countByItemId.get(id) ?? 0,
    balanceFor,
  });
  circlePanelEl.hidden = !circlePanel.open;
  if (!circlePanel.open) { circleUi.signature = ""; return; }
  if (!force && circlePanel.signature === circleUi.signature) return;
  circleUi.signature = circlePanel.signature;
  circlePanelEl.innerHTML =
    `<div><b>转生/经脉</b> ${esc(circlePanel.summaryText)}`
    + ` <button data-act="close">关闭(R)</button>`
    + (live ? ` <button data-act="refresh">刷新次数</button>` : "")
    + `</div>`
    + `<div class="row">${esc(circlePanel.circleText)}`
    + (circlePanel.circleReady != null
        ? ` ${circlePanel.circleReady ? "可转生" : "条件未满"}` : "")
    + (live ? ` <button data-act="circleup">转生</button>` : "")
    + `</div>`
    + (circlePanel.rows.length ? circlePanel.rows.map((r) =>
        `<div class="row">${esc(r.display)}`
        + (live
            ? ` <button data-act="exchange" data-id="${r.type}">兑换</button>`
            : "")
        + `</div>`).join("")
      : `<div>兑换配置未加载</div>`)
    + (circlePanel.unknownTypes.length
        ? `<div>未知兑换 type: ${circlePanel.unknownTypes.join(",")}</div>`
        : "")
    + `<div class="row">${esc(circlePanel.meridiansText)}`
    + (circlePanel.meridiansDot != null
        ? ` ${circlePanel.meridiansDot ? "可升级" : "条件未满"}` : "")
    + (live ? ` <button data-act="meridiansup">经脉升级</button>` : "")
    + `</div>`
    + (circlePanel.lastCircleResult != null
        ? `<div>上次转生 result=${circlePanel.lastCircleResult}</div>` : "")
    + (circlePanel.meridiansResult != null
        ? `<div>上次经脉 result=${circlePanel.meridiansResult}</div>` : "");
}
circlePanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") { circleUi.open = false; updateCirclePanel(true); return; }
  const ses = live?.transport?.session;
  if (!ses) { updateCirclePanel(true); return; } // 回放点击不发包
  try {
    if (act === "refresh") ses.requestExchangeList();
    else if (act === "exchange")
      ses.exchangeCircle(Number(btn.dataset.id));
    else if (act === "circleup") ses.requestCircleUp();
    else if (act === "meridiansup") ses.requestMeridiansUp();
    live.status = `转生/经脉操作 ${act} 已发`;
    updateCirclePanel(true);
  } catch (e) { live.status = `转生/经脉操作失败: ${e.message}`; }
});

// ---- 祝福面板 (src/bless_panel.mjs 纯逻辑, 回放/live 共用) ----
const blessPanelEl = document.getElementById("blesspanel");
const blessUi = { open: params.get("bless") === "1",
                  signature: "", selectedLevel: null,
                  autoTimer: null };
let blessPanel = null;
let blessTablesWired = null;
function currentBless() {
  return replay ? replay.bless
    : (live?.transport?.session?.bless ?? null);
}
function blessBag() {
  return replay ? replay.bag
    : (live?.transport?.session?.bag ?? null);
}
function blessItemCount() {
  return blessBag()?.countByItemId.get(BLESS_ITEM_ID) ?? 0;
}
function wireBlessTables() {
  // 配置包异步到达后给回放/live 祝福 Store 注入配置查询
  if (!configTables || blessTablesWired === configTables) return;
  blessTablesWired = configTables;
  const conf = {
    blessRows: () => configTables.blessConfRows(),
    blessConst: () => configTables.blessConstConfig(),
  };
  replay?.bless.setConfProviders(conf);
  live?.transport?.session?.setBlessTables(configTables);
}
function stopBlessAuto() {
  if (blessUi.autoTimer != null) {
    clearInterval(blessUi.autoTimer);
    blessUi.autoTimer = null;
  }
}
function toggleBlessPanel() {
  blessUi.open = !blessUi.open;
  // 旧 BlessView 打开不拉包: 祝福值走属性84,
  // 油数走背包; 关窗 hideView 停自动定时
  if (!blessUi.open) stopBlessAuto();
  updateBlessPanel(true);
}
function updateBlessPanel(force = false) {
  if (!entityScene) { blessPanelEl.hidden = true; blessPanel = null; return; }
  wireBlessTables();
  const props = entityScene.store.self?.props;
  const prop = (id) => props?.get(id) ?? null;
  blessPanel = blessPanelStateFor({
    bless: currentBless(), tables: configTables,
    open: blessUi.open,
    blessValue: prop(PROP.AP_ZJ_VALUE),
    itemCount: blessBag() ? blessItemCount() : null,
    // VIP 等级未接线透出 null, 自动资格只判转生
    // (旧 isCanAuto: VIP>3 或转生>5)
    circle: prop(PROP.AP_ACTOR_CIRCLE),
    selectedLevel: blessUi.selectedLevel,
    autoOn: blessUi.autoTimer != null,
  });
  blessPanelEl.hidden = !blessPanel.open;
  if (!blessPanel.open) { blessUi.signature = ""; return; }
  if (!force && blessPanel.signature === blessUi.signature) return;
  blessUi.signature = blessPanel.signature;
  blessPanelEl.innerHTML =
    `<div><b>祝福</b> ${esc(blessPanel.summaryText)}`
    + ` <button data-act="close">关闭(L)</button>`
    + (live ? ` <button data-act="bless">祝福</button>`
        + ` <button data-act="auto">${blessPanel.autoOn
            ? "停自动" : "自动"}</button>` : "")
    + `</div>`
    + `<div class="row">${esc(blessPanel.detailText)}</div>`
    + (blessPanel.rows.length ? blessPanel.rows.map((r) =>
        `<div class="row">${esc(r.display)}`
        + ` <button data-act="select" data-id="${r.level}">详情</button>`
        + `</div>`).join("")
      : `<div>祝福配置未加载</div>`)
    + (blessPanel.canBless != null
        ? `<div>${blessPanel.canBless ? "可祝福(红点)" : "祝福油不足"}</div>` : "")
    + (blessPanel.lastResult != null
        ? `<div>上次 18/1 result=${blessPanel.lastResult}`
          + ` 共${blessPanel.resultCount}次</div>` : "");
}
blessPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    blessUi.open = false; stopBlessAuto();
    updateBlessPanel(true); return;
  }
  if (act === "select") {
    blessUi.selectedLevel = Number(btn.dataset.id);
    updateBlessPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateBlessPanel(true); return; } // 回放点击不发包
  try {
    if (act === "bless") {
      // 旧单次按钮无油数拦截恒发 18/1(1)
      ses.requestBless(1);
      live.status = "祝福操作 bless 已发";
    } else if (act === "auto") {
      if (blessUi.autoTimer != null) {
        stopBlessAuto();
        live.status = "祝福自动已停";
      } else if (blessPanel?.canAuto === true) {
        // 旧自动: 立即发一次 + 每 150ms 定时,
        // 祝福油耗尽停 (获取途径窗不复刻)
        const tick = () => {
          if (blessItemCount() > 0) {
            try { ses.requestBless(1); }
            catch (e) {
              stopBlessAuto();
              live.status = `祝福自动失败: ${e.message}`;
            }
          } else {
            stopBlessAuto();
            live.status = "祝福油耗尽,自动已停";
          }
          updateBlessPanel(true);
        };
        tick();
        if (blessItemCount() > 0)
          blessUi.autoTimer =
            setInterval(tick, BLESS_AUTO_INTERVAL_MS);
      } else {
        // 旧不满足 isCanAuto 只弹提示不发包
        live.status = "自动祝福需 VIP4 或 6 转";
      }
    }
    updateBlessPanel(true);
  } catch (e) { live.status = `祝福操作失败: ${e.message}`; }
});

// ---- 强化面板 (src/strengthen_panel.mjs 纯逻辑, 回放/live 共用) ----
const strengthenPanelEl = document.getElementById("strengthenpanel");
const strengthenUi = { open: params.get("strengthen") === "1",
                       signature: "", selected: null };
let strengthenPanel = null;
let strengthenTablesWired = null;
function currentStrengthen() {
  return replay ? replay.strengthen
    : (live?.transport?.session?.strengthen ?? null);
}
function wireStrengthenTables() {
  if (!configTables || strengthenTablesWired === configTables) return;
  strengthenTablesWired = configTables;
  const conf = {
    row: (kind, pos, lv) =>
      configTables.strengthenRow(kind, pos, lv),
    maxLv: (kind, pos) =>
      configTables.strengthenMaxLv(kind, pos),
    posList: (kind) => configTables.strengthenPosList(kind),
    ringJobRow: (pos, lv, job) =>
      configTables.ringJobRow(pos, lv, job),
    ringTabRow: (id) => configTables.ringTabRow(id),
  };
  replay?.strengthen.setConfProviders(conf);
  live?.transport?.session?.setStrengthenTables(configTables);
}
function toggleStrengthenPanel() {
  strengthenUi.open = !strengthenUi.open;
  // 旧各视图打开 sendStrengthenInit 本类 (登录
  // 另自动发 1/3/4/2); 合并面板 live 打开拉
  // 全部五类
  const ses = live?.transport?.session;
  if (strengthenUi.open && ses?.state === "in-game") {
    try {
      for (const type of [1, 2, 3, 4, 5])
        ses.requestStrengthenInit(type);
    } catch { /* 状态竞态不崩 */ }
  }
  updateStrengthenPanel(true);
}
function updateStrengthenPanel(force = false) {
  if (!entityScene) {
    strengthenPanelEl.hidden = true;
    strengthenPanel = null; return;
  }
  wireStrengthenTables();
  const props = entityScene.store.self?.props;
  const prop = (id) => props?.get(id) ?? null;
  const bag = replay ? replay.bag
    : (live?.transport?.session?.bag ?? null);
  strengthenPanel = strengthenPanelStateFor({
    strengthen: currentStrengthen(), tables: configTables,
    open: strengthenUi.open,
    job: prop(PROP.AP_JOB),
    playerLevel: prop(PROP.AP_LEVEL),
    selected: strengthenUi.selected,
    // 余额只接背包物品 (type0), 货币余额未接线
    // 透出 null 红点不冒充
    balance: bag ? (type, id) => type === 0
      ? (bag.countByItemId.get(id) ?? 0) : null : null,
  });
  strengthenPanelEl.hidden = !strengthenPanel.open;
  if (!strengthenPanel.open) {
    strengthenUi.signature = ""; return;
  }
  if (!force
      && strengthenPanel.signature === strengthenUi.signature)
    return;
  strengthenUi.signature = strengthenPanel.signature;
  strengthenPanelEl.innerHTML =
    `<div><b>强化</b> ${esc(strengthenPanel.summaryText)}`
    + ` <button data-act="close">关闭(J)</button></div>`
    + `<div class="row">${esc(strengthenPanel.detailText)}</div>`
    + strengthenPanel.sections.map((sec) =>
        `<div><b>${esc(sec.label)}</b>`
        + (sec.loaded ? "" : " 未加载") + `</div>`
        + sec.rows.map((r) =>
            `<div class="row">${esc(r.display)}`
            + ` <button data-act="select" data-type="${r.type}"`
            + ` data-pos="${r.pos}">详情</button>`
            + (live && !r.isMax
              ? ` <button data-act="up" data-type="${r.type}"`
                + ` data-pos="${r.pos}">强化</button>` : "")
            + `</div>`).join("")).join("")
    + (strengthenPanel.lastText
        ? `<div>${esc(strengthenPanel.lastText)}</div>` : "");
}
strengthenPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    strengthenUi.open = false;
    updateStrengthenPanel(true); return;
  }
  if (act === "select") {
    strengthenUi.selected = {
      type: Number(btn.dataset.type),
      pos: Number(btn.dataset.pos) };
    updateStrengthenPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateStrengthenPanel(true); return; }
  try {
    if (act === "up") {
      ses.requestStrengthen(Number(btn.dataset.type),
                            Number(btn.dataset.pos));
      live.status = "强化操作已发";
    }
    updateStrengthenPanel(true);
  } catch (e) { live.status = `强化操作失败: ${e.message}`; }
});

// ---- Boss 面板 (src/boss_panel.mjs 纯逻辑, 回放/live 共用) ----
const bossPanelEl = document.getElementById("bosspanel");
const bossUi = { open: params.get("boss") === "1",
                 signature: "", selectedMold: null,
                 selectedSerial: null };
let bossPanel = null;
let bossTablesWired = null;
function currentBoss() {
  return replay ? replay.boss
    : (live?.transport?.session?.boss ?? null);
}
function wireBossTables() {
  if (!configTables || bossTablesWired === configTables) return;
  bossTablesWired = configTables;
  const conf = {
    bossRow: (serial) => configTables.bossRow(serial),
    bossRows: () => configTables.bossConfRows(),
    shenZhuang: () => configTables.shenZhuangConfig(),
  };
  replay?.boss.setConfProviders(conf);
  live?.transport?.session?.setBossTables(configTables);
}
function toggleBossPanel() {
  bossUi.open = !bossUi.open;
  // 旧 BossView 打开 send_49_1 拉列表
  const ses = live?.transport?.session;
  if (bossUi.open && ses?.state === "in-game") {
    try { ses.requestBossList(); } catch { /* 状态竞态不崩 */ }
  }
  updateBossPanel(true);
}
function updateBossPanel(force = false) {
  if (!entityScene) {
    bossPanelEl.hidden = true;
    bossPanel = null; return;
  }
  wireBossTables();
  const props = entityScene.store.self?.props;
  bossPanel = bossPanelStateFor({
    boss: currentBoss(), tables: configTables,
    open: bossUi.open,
    level: props?.get(PROP.AP_LEVEL) ?? null,
    selectedMold: bossUi.selectedMold,
    selectedSerial: bossUi.selectedSerial,
    nowMs: Date.now(),
  });
  bossPanelEl.hidden = !bossPanel.open;
  if (!bossPanel.open) { bossUi.signature = ""; return; }
  if (!force && bossPanel.signature === bossUi.signature)
    return;
  bossUi.signature = bossPanel.signature;
  bossPanelEl.innerHTML =
    `<div><b>Boss</b> ${esc(bossPanel.summaryText)}`
    + ` <button data-act="close">关闭(X)</button>`
    + (live ? ` <button data-act="refresh">刷新列表</button>` : "")
    + `</div>`
    + (bossPanel.tabs.length
      ? `<div>` + bossPanel.tabs.map((t) =>
          `<button data-act="tab" data-mold="${t.mold}">`
          + `${esc(t.label)}${t.mold === bossPanel.curMold
              ? "*" : ""}</button>`).join(" ") + `</div>` : "")
    + `<div class="row">${esc(bossPanel.detailText)}</div>`
    + bossPanel.rows.map((r) =>
        `<div class="row">${esc(r.display)}`
        + ` <button data-act="select" data-serial="${r.serial}">详情</button>`
        + (live && r.cfgEntityid != null
          ? ` <button data-act="goto" data-serial="${r.serial}"`
            + ` data-entityid="${r.cfgEntityid}">前往</button>` : "")
        + `</div>`).join("")
    + (bossPanel.belongText
      ? `<div>${esc(bossPanel.belongText)}</div>` : "")
    + (bossPanel.timesText
      ? `<div>${esc(bossPanel.timesText)}</div>` : "")
    + (bossPanel.fightText
      ? `<div>${esc(bossPanel.fightText)}</div>` : "");
}
bossPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    bossUi.open = false;
    updateBossPanel(true); return;
  }
  if (act === "tab") {
    bossUi.selectedMold = Number(btn.dataset.mold);
    bossUi.selectedSerial = null;
    updateBossPanel(true); return;
  }
  if (act === "select") {
    bossUi.selectedSerial = Number(btn.dataset.serial);
    updateBossPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateBossPanel(true); return; }
  try {
    if (act === "refresh") {
      ses.requestBossList();
      live.status = "Boss列表已请求";
    } else if (act === "goto") {
      ses.requestBossGoto(Number(btn.dataset.serial),
                          Number(btn.dataset.entityid));
      live.status = "Boss前往已发";
    }
    updateBossPanel(true);
  } catch (e) { live.status = `Boss操作失败: ${e.message}`; }
});

// ---- 神魔面板 (src/ghost_panel.mjs 纯逻辑, 回放/live 共用) ----
const ghostPanelEl = document.getElementById("ghostpanel");
const ghostUi = { open: params.get("ghost") === "1",
                  signature: "", selectedPos: null,
                  useYuanbao: false, auto: null };
let ghostPanel = null;
let ghostTablesWired = null;
function currentGhost() {
  return replay ? replay.ghost
    : (live?.transport?.session?.ghost ?? null);
}
function ghostBag() {
  return replay ? replay.bag
    : (live?.transport?.session?.bag ?? null);
}
function ghostItemCount() {
  return ghostBag()?.countByItemId.get(GHOST_ITEM_ID) ?? 0;
}
function wireGhostTables() {
  if (!configTables || ghostTablesWired === configTables) return;
  ghostTablesWired = configTables;
  const conf = {
    bodyRow: (pos, lv) => configTables.ghostBodyRow(pos, lv),
    bodyPosList: () => configTables.ghostPosList(),
    levelRow: (kind, lv) => configTables.ghostLevelRow(kind, lv),
    constConfig: () => configTables.ghostConstConfig(),
    replaceConfig: () => configTables.ghostReplaceConfig(),
  };
  replay?.ghost.setConfProviders(conf);
  live?.transport?.session?.setGhostTables(configTables);
}
function stopGhostAuto() {
  if (ghostUi.auto?.timer != null)
    clearInterval(ghostUi.auto.timer);
  ghostUi.auto = null;
}
function toggleGhostPanel() {
  ghostUi.open = !ghostUi.open;
  // 旧 GhostView 打开 send_31_1 拉列表;
  // 关窗停自动修炼
  if (!ghostUi.open) stopGhostAuto();
  const ses = live?.transport?.session;
  if (ghostUi.open && ses?.state === "in-game") {
    try { ses.requestGhostList(); } catch { /* 状态竞态不崩 */ }
  }
  updateGhostPanel(true);
}
function updateGhostPanel(force = false) {
  if (!entityScene) {
    ghostPanelEl.hidden = true;
    ghostPanel = null; return;
  }
  wireGhostTables();
  const props = entityScene.store.self?.props;
  ghostPanel = ghostPanelStateFor({
    ghost: currentGhost(), tables: configTables,
    open: ghostUi.open,
    circle: props?.get(PROP.AP_ACTOR_CIRCLE) ?? null,
    itemCount: ghostBag() ? ghostItemCount() : null,
    selectedPos: ghostUi.selectedPos,
    useYuanbao: ghostUi.useYuanbao,
    autoPos: ghostUi.auto?.pos ?? null,
  });
  ghostPanelEl.hidden = !ghostPanel.open;
  if (!ghostPanel.open) { ghostUi.signature = ""; return; }
  if (!force && ghostPanel.signature === ghostUi.signature)
    return;
  ghostUi.signature = ghostPanel.signature;
  ghostPanelEl.innerHTML =
    `<div><b>神魔</b> ${esc(ghostPanel.summaryText)}`
    + ` <button data-act="close">关闭(Z)</button>`
    + (live ? ` <button data-act="refresh">刷新列表</button>`
        + ` <button data-act="yuanbao">元宝代替`
        + `${ghostUi.useYuanbao ? "开" : "关"}</button>` : "")
    + `</div>`
    + `<div class="row">${esc(ghostPanel.detailText)}</div>`
    + ghostPanel.rows.map((r) =>
        `<div class="row">${esc(r.display)}`
        + ` <button data-act="select" data-pos="${r.pos}">详情</button>`
        + (live
          ? ` <button data-act="up" data-pos="${r.pos}">修炼</button>`
            + ` <button data-act="auto" data-pos="${r.pos}">`
            + `${ghostUi.auto?.pos === r.pos
                ? "停自动" : "自动"}</button>` : "")
        + `</div>`).join("")
    + (ghostPanel.replaceText
      ? `<div>${esc(ghostPanel.replaceText)}</div>` : "")
    + (ghostPanel.titleattr.length
      ? `<div>称号属性 ${esc(ghostPanel.titleattr.join(" "))}</div>`
      : "")
    + (ghostPanel.lastResult != null
      ? `<div>上次 31/2 result=${ghostPanel.lastResult}`
        + ` 共${ghostPanel.resultCount}次</div>` : "");
}
// 单次修炼拦截同旧 ResonateItemRender/upPost:
// 满级不发; 未开元宝代替且结晶不足开获取
// 途径窗不发 (本层只提示不复刻窗); 绑定
// 金币/元宝余额未接线不拦。
function ghostUpOnce(ses, pos) {
  const row = ghostPanel?.rows.find((r) => r.pos === pos);
  if (row?.isMax) {
    live.status = "已达最大等级";
    return false;
  }
  if (!ghostUi.useYuanbao && ghostItemCount() < 1) {
    live.status = "神魔结晶不足";
    return false;
  }
  ses.requestGhostUp(pos, ghostUi.useYuanbao);
  return true;
}
ghostPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    ghostUi.open = false; stopGhostAuto();
    updateGhostPanel(true); return;
  }
  if (act === "select") {
    ghostUi.selectedPos = Number(btn.dataset.pos);
    updateGhostPanel(true); return;
  }
  if (act === "yuanbao") {
    ghostUi.useYuanbao = !ghostUi.useYuanbao;
    updateGhostPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateGhostPanel(true); return; }
  try {
    if (act === "refresh") {
      ses.requestGhostList();
      live.status = "神魔列表已请求";
    } else if (act === "up") {
      if (ghostUpOnce(ses, Number(btn.dataset.pos)))
        live.status = "神魔修炼已发";
    } else if (act === "auto") {
      const pos = Number(btn.dataset.pos);
      if (ghostUi.auto?.pos === pos) {
        stopGhostAuto();
        live.status = "神魔自动已停";
      } else {
        stopGhostAuto();
        // 目标默认下一级 (旧 GhostAutoView
        // 默认 lvMin, 弹窗选级未复刻)
        const row = ghostPanel?.rows.find(
          (r) => r.pos === pos);
        const target = (row?.nLv ?? 0) + 1;
        const auto = { pos, target, timer: null,
                       sentCount: -1 };
        ghostUi.auto = auto;
        const tick = () => {
          const cur = currentGhost()?.entry(pos);
          if ((cur?.nLv ?? 0) >= target) {
            stopGhostAuto();
            live.status = "神魔自动达目标已停";
            updateGhostPanel(true); return;
          }
          // autoLock 同旧: 一次一发, 回包
          // (resultCount 变化) 后解锁
          const rc = currentGhost()?.resultCount ?? 0;
          if (auto.sentCount === rc) return;
          try {
            if (!ghostUpOnce(ses, pos)) {
              stopGhostAuto();
              updateGhostPanel(true); return;
            }
            auto.sentCount = rc;
          } catch (e) {
            stopGhostAuto();
            live.status = `神魔自动失败: ${e.message}`;
          }
          updateGhostPanel(true);
        };
        tick();
        if (ghostUi.auto === auto)
          auto.timer = setInterval(
            tick, GHOST_AUTO_INTERVAL_MS);
        live.status = `神魔自动修炼到${target}级`;
      }
    }
    updateGhostPanel(true);
  } catch (e) { live.status = `神魔操作失败: ${e.message}`; }
});

// ---- 仓库面板 (src/warehouse_panel.mjs 纯逻辑, 回放/live 共用) ----
const warehousePanelEl =
  document.getElementById("warehousepanel");
const warehouseUi = {
  open: params.get("warehouse") === "1",
  signature: "", tab: 0, saveSelect: false,
  selectedGeziIdx: null };
let warehousePanel = null;
let warehouseTablesWired = null;
function currentWarehouse() {
  return replay ? replay.warehouse
    : (live?.transport?.session?.warehouse
       ?? null);
}
function wireWarehouseTables() {
  if (!configTables
      || warehouseTablesWired === configTables)
    return;
  warehouseTablesWired = configTables;
  const conf = {
    warehouseConfig: () =>
      configTables.warehouseConfig(),
  };
  replay?.warehouse.setConfProviders(conf);
  live?.transport?.session
    ?.setWarehouseTables(configTables);
}
function toggleWarehousePanel() {
  warehouseUi.open = !warehouseUi.open;
  const ses = live?.transport?.session;
  if (warehouseUi.open) {
    // 旧 WarehouseWin.open: 同开背包,
    // saveCheck/页签复位, send_23_1 拉全量
    warehouseUi.saveSelect = false;
    warehouseUi.tab = 0;
    bagUi.open = true;
    updateBagPanel(true);
    if (ses?.state === "in-game") {
      try { ses.requestWarehouseList(); }
      catch { /* 状态竞态不崩 */ }
    }
  } else {
    // 旧 close: saveSelect 复位
    warehouseUi.saveSelect = false;
  }
  updateWarehousePanel(true);
}
function updateWarehousePanel(force = false) {
  if (!entityScene) {
    warehousePanelEl.hidden = true;
    warehousePanel = null; return;
  }
  wireWarehouseTables();
  const props = entityScene.store.self?.props;
  warehousePanel = warehousePanelStateFor({
    warehouse: currentWarehouse(),
    tables: configTables,
    open: warehouseUi.open,
    tab: warehouseUi.tab,
    // VIP 等级 (VipData.getMyVipLv)
    // 未接线透出 null, 可用格未知
    vipLv: null,
    level: props?.get(PROP.AP_LEVEL) ?? null,
    saveSelect: warehouseUi.saveSelect,
    selectedGeziIdx:
      warehouseUi.selectedGeziIdx,
  });
  warehousePanelEl.hidden = !warehousePanel.open;
  if (!warehousePanel.open) {
    warehouseUi.signature = ""; return;
  }
  if (!force && warehousePanel.signature
      === warehouseUi.signature) return;
  warehouseUi.signature = warehousePanel.signature;
  warehousePanelEl.innerHTML =
    `<div><b>仓库</b> `
    + `${esc(warehousePanel.summaryText)}`
    + ` <button data-act="close">关闭(Q)</button>`
    + (live
        ? ` <button data-act="refresh">刷新</button>`
          + ` <button data-act="tidy">整理</button>`
          + ` <button data-act="savecheck">`
          + `存取勾选${warehouseUi.saveSelect
              ? "开" : "关"}</button>`
        : "")
    + `</div>`
    + `<div>${warehousePanel.tabs.map((t) =>
        `<button data-tab="${t.tab}"`
        + `${t.tab === warehousePanel.activeTab
            ? ' class="on"' : ""}>`
        + `${esc(t.display)}</button>`).join("")}`
    + `</div>`
    + `<div class="row">`
    + `${esc(warehousePanel.detailText)}</div>`
    + warehousePanel.cells
        .filter((c) => !c.empty)
        .map((c) =>
          `<div class="row">${esc(c.display)}`
          + ` <button data-act="select"`
          + ` data-gezi="${c.geziIdx}">详情</button>`
          + (live
              ? ` <button data-act="take"`
                + ` data-series="${c.series}">`
                + `取出</button>` : "")
          + `</div>`).join("")
    + (warehousePanel.filledCount === 0
        ? `<div class="row">本页签无物品</div>`
        : "")
    + (warehousePanel.vipTip
        ? `<div>${esc(warehousePanel.vipTip)}</div>`
        : "")
    + (warehousePanel.canOpenWith === false
        && warehousePanel.tips
        ? `<div>${esc(warehousePanel.tips)}</div>`
        : "");
}
warehousePanelEl.addEventListener("click", (ev) => {
  const tabBtn = ev.target.closest("[data-tab]");
  if (tabBtn) {
    warehouseUi.tab = Number(tabBtn.dataset.tab);
    updateWarehousePanel(true); return;
  }
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    warehouseUi.open = false;
    warehouseUi.saveSelect = false;
    updateWarehousePanel(true); return;
  }
  if (act === "select") {
    warehouseUi.selectedGeziIdx =
      Number(btn.dataset.gezi);
    updateWarehousePanel(true); return;
  }
  if (act === "savecheck") {
    warehouseUi.saveSelect =
      !warehouseUi.saveSelect;
    // 旧 saveSelect 同步 Mgr, 背包单击
    // 存入以此为准
    const wh = currentWarehouse();
    if (wh) wh.saveSelect = warehouseUi.saveSelect;
    updateWarehousePanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateWarehousePanel(true); return; }
  try {
    if (act === "refresh") {
      ses.requestWarehouseList();
      live.status = "仓库列表已请求";
    } else if (act === "tidy") {
      ses.requestWarehouseTidy();
      live.status = "仓库整理已发";
    } else if (act === "take") {
      // 旧取出查 wItemId, 锁格不拦
      ses.requestWarehouseTake(
        Number(btn.dataset.series));
      live.status = "仓库取出已发";
    }
    updateWarehousePanel(true);
  } catch (e) {
    live.status = `仓库操作失败: ${e.message}`;
  }
});

// ---- 全局面板 (src/global_panel.mjs 纯逻辑, 回放/live 共用) ----
const globalPanelEl =
  document.getElementById("globalpanel");
const globalUi = {
  open: params.get("global") === "1",
  signature: "" };
let globalPanel = null;
let globalTablesWired = null;
function currentGlobal() {
  return replay ? replay.globalData
    : (live?.transport?.session?.globalData
       ?? null);
}
function currentRank() {
  return replay ? replay.rank
    : (live?.transport?.session?.rank
       ?? null);
}
function wireGlobalTables() {
  if (!configTables
      || globalTablesWired === configTables)
    return;
  globalTablesWired = configTables;
  const conf = {
    systemOpenRows: () =>
      configTables.systemOpenRows(),
    systemOpenMainRows: () =>
      configTables.systemOpenMainRows(),
    levelUpExpRow: (lv) =>
      configTables.levelUpExpRow(lv),
    officeRow: (pos) =>
      configTables.officeRow(pos),
    popupRows: () => configTables.popupRows(),
    getItemRouteRow: (id) =>
      configTables.getItemRouteRow(id),
    moneytreeConfig: () =>
      configTables.moneytreeConfig(),
    onlineTimeRow: (type, id) =>
      configTables.onlineTimeRow(type, id),
    onlineTimeRows: (type) =>
      configTables.onlineTimeRows(type),
    blueDiamondLevelRows: () =>
      configTables.blueDiamondLevelRows(),
    blueDiamondDailyRows: () =>
      configTables.blueDiamondDailyRows(),
  };
  replay?.globalData.setConfProviders(conf);
  replay?.globalData.setContextProviders({
    teamRoleIds: () =>
      replay.team.members.map((m) => m.roleId),
  });
  live?.transport?.session
    ?.setGlobalTables(configTables);
}
function toggleGlobalPanel() {
  globalUi.open = !globalUi.open;
  const ses = live?.transport?.session;
  if (globalUi.open && ses?.state === "in-game") {
    // 旧行为: 转生窗拉各转人数 26/45, 附近
    // 页签拉附近玩家 26/44, 摇钱树 26/68
    // 进图自动/福利窗打开拉
    try {
      ses.requestRoleCircleCounts();
      ses.requestNearPlayers();
      ses.requestCashCow();
    } catch { /* 状态竞态不崩 */ }
  }
  updateGlobalPanel(true);
}
function updateGlobalPanel(force = false) {
  if (!entityScene) {
    globalPanelEl.hidden = true;
    globalPanel = null; return;
  }
  wireGlobalTables();
  const props = entityScene.store.self?.props;
  globalPanel = globalPanelStateFor({
    globalData: currentGlobal(),
    tables: configTables,
    open: globalUi.open,
    level: props?.get(PROP.AP_LEVEL) ?? null,
    circle: props?.get(PROP.AP_ACTOR_CIRCLE)
      ?? null,
    office: props?.get(PROP.OFFICIAL_POSITION)
      ?? null,
  });
  globalPanelEl.hidden = !globalPanel.open;
  if (!globalPanel.open) {
    globalUi.signature = ""; return;
  }
  if (!force && globalPanel.signature
      === globalUi.signature) return;
  globalUi.signature = globalPanel.signature;
  const rows = (list, empty) => list.length
    ? list.map((r) =>
        `<div class="row">${esc(r.display)}</div>`)
        .join("")
    : `<div class="row">${empty}</div>`;
  globalPanelEl.innerHTML =
    `<div><b>全局</b> `
    + `${esc(globalPanel.summaryText)}`
    + ` <button data-act="close">关闭(E)</button>`
    + (live
        ? ` <button data-act="refresh">刷新</button>`
          + ` <button data-act="rank">膜拜榜</button>`
          + ` <button data-act="shabak">沙城</button>`
          + ` <button data-act="guildrank">行会榜</button>`
          + ` <button data-act="cumulative">累计在线</button>`
          + ` <button data-act="cashcow">摇钱树</button>`
        : "")
    + `</div>`
    + `<div class="row">`
    + `${esc(globalPanel.welfareText)}</div>`
    + `<div><b>各转人数</b></div>`
    + rows(globalPanel.roleCircleRows,
           "未拉取(打开拉26/45)")
    + `<div><b>附近玩家</b></div>`
    + rows(globalPanel.nearRows,
           "未拉取(打开拉26/44)")
    + `<div><b>排行榜</b></div>`
    + rows(globalPanel.rankRows, "未拉取")
    + `<div><b>沙城/行会榜/假人</b></div>`
    + rows([...globalPanel.shabakRows,
            ...globalPanel.guildRankRows,
            ...globalPanel.dummyRows], "无数据")
    + `<div><b>系统开放</b></div>`
    + rows(globalPanel.systemRows,
           "配置未加载");
}
globalPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    globalUi.open = false;
    updateGlobalPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateGlobalPanel(true); return; }
  try {
    if (act === "refresh") {
      ses.requestRoleCircleCounts();
      ses.requestNearPlayers();
      ses.requestCashCow();
      live.status = "全局数据已请求";
    } else if (act === "rank") {
      ses.requestRankList(
        RANK_DETAIL_TYPE.rtMoBaiRankList, 100);
      live.status = "膜拜榜已请求";
    } else if (act === "shabak") {
      ses.requestShabakInfo();
      live.status = "沙城信息已请求";
    } else if (act === "guildrank") {
      ses.requestGuildRank(
        RANK_DETAIL_TYPE.CrossServerShabak, 50);
      live.status = "行会榜已请求";
    } else if (act === "cumulative") {
      ses.requestCumulativeOnline();
      live.status = "累计在线已请求";
    } else if (act === "cashcow") {
      ses.claimCashCow();
      live.status = "摇钱树已发";
    }
    updateGlobalPanel(true);
  } catch (e) {
    live.status = `全局操作失败: ${e.message}`;
  }
});

// ---- 副本面板 (src/fuben_panel.mjs 纯逻辑, 回放/live 共用) ----
const fubenPanelEl =
  document.getElementById("fubenpanel");
const fubenUi = {
  open: params.get("fuben") === "1",
  selectedFbid: null, signature: "" };
let fubenPanel = null;
let fubenTablesWired = null;
function currentFuben() {
  return replay ? replay.fuben
    : (live?.transport?.session?.fuben
       ?? null);
}
function wireFubenTables() {
  if (!configTables
      || fubenTablesWired === configTables)
    return;
  fubenTablesWired = configTables;
  const conf = {
    staticFubenRow: (fbid) =>
      configTables.staticFubenRow(fbid),
    staticFubenRows: () =>
      configTables.staticFubenRows(),
    fubenView: (fbid) =>
      configTables.fubenView(fbid),
  };
  replay?.fuben.setConfProviders(conf);
  live?.transport?.session
    ?.setFubenTables(configTables);
}
function toggleFubenPanel() {
  fubenUi.open = !fubenUi.open;
  // 旧 FuBenView 打开不发 sys20,
  // 20/4/20/5 靠服务端推送, 不拉包
  updateFubenPanel(true);
}
function updateFubenPanel(force = false) {
  if (!entityScene) {
    fubenPanelEl.hidden = true;
    fubenPanel = null; return;
  }
  wireFubenTables();
  fubenPanel = fubenPanelStateFor({
    fuben: currentFuben(),
    tables: configTables,
    open: fubenUi.open,
    selectedFbid: fubenUi.selectedFbid,
  });
  fubenPanelEl.hidden = !fubenPanel.open;
  if (!fubenPanel.open) {
    fubenUi.signature = ""; return;
  }
  if (!force && fubenPanel.signature
      === fubenUi.signature) return;
  fubenUi.signature = fubenPanel.signature;
  fubenPanelEl.innerHTML =
    `<div><b>副本</b> `
    + `${esc(fubenPanel.summaryText)}`
    + ` <button data-act="close">关闭(7)</button>`
    + (live
        ? ` <button data-act="exit">退出副本</button>`
          + ` <button data-act="win-exit">胜利结算+退出</button>`
          + ` <button data-act="send1">选中发20/1(未定性)</button>`
        : "")
    + `</div>`
    + `<div class="row">`
    + `${esc(fubenPanel.detailText)}</div>`
    + (fubenPanel.rows.length
        ? fubenPanel.rows.map((r) =>
            `<div class="row" data-fbid="${r.fbid}"`
            + ` style="cursor:pointer${
                r.fbid === fubenPanel.selected?.fbid
                  ? ";background:rgba(255,180,0,.25)"
                  : ""}">`
            + `${esc(r.display)}</div>`)
            .join("")
        : `<div class="row">副本配置未加载</div>`);
}
fubenPanelEl.addEventListener("click", (ev) => {
  const rowEl = ev.target.closest("[data-fbid]");
  if (rowEl) {
    fubenUi.selectedFbid =
      Number(rowEl.dataset.fbid);
    updateFubenPanel(true); return;
  }
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    fubenUi.open = false;
    updateFubenPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateFubenPanel(true); return; }
  try {
    if (act === "exit") {
      // 旧 suitBtn: CautionView 确认后
      // send_20_2(GameMap.fubenID)
      if (!confirm("退出当前副本?")) return;
      ses.exitFuben();
      live.status = "退出副本已发(20/2)";
    } else if (act === "win-exit") {
      // 旧 FightResultWin 胜利退出顺序
      ses.requestFubenWin();
      ses.exitFuben();
      live.status = "胜利结算+退出已发(20/3+20/2)";
    } else if (act === "send1") {
      const fbid = fubenPanel?.selected?.fbid;
      if (fbid == null) return;
      ses.requestFuben1(fbid);
      live.status = `20/1 已发 fbid${fbid}(未定性)`;
    }
    updateFubenPanel(true);
  } catch (e) {
    live.status = `副本操作失败: ${e.message}`;
  }
});

// ---- 掉落面板 (src/drop_panel.mjs 纯逻辑, 回放/live 共用) ----
const dropPanelEl =
  document.getElementById("droppanel");
const dropUi = {
  open: params.get("drop") === "1",
  selectedPackId: null, signature: "" };
let dropPanel = null;
let dropTablesWired = null;
function currentDrop() {
  return replay ? replay.drop
    : (live?.transport?.session?.drop
       ?? null);
}
function wireDropTables() {
  if (!configTables
      || dropTablesWired === configTables)
    return;
  dropTablesWired = configTables;
  replay?.drop.setConfProviders({
    itemView: (id) =>
      configTables.itemView(id),
  });
  live?.transport?.session
    ?.setDropTables(configTables);
}
function toggleDropPanel() {
  dropUi.open = !dropUi.open;
  // 旧无掉落面板/无拉取包, 15/10
  // 出生靠服务端推送, 打开不发包
  updateDropPanel(true);
}
function updateDropPanel(force = false) {
  if (!entityScene) {
    dropPanelEl.hidden = true;
    dropPanel = null; return;
  }
  wireDropTables();
  const selfPos = live?.transport?.session
    ?.selfPos ?? null;
  dropPanel = dropPanelStateFor({
    drop: currentDrop(),
    tables: configTables,
    open: dropUi.open,
    selectedPackId: dropUi.selectedPackId,
    selfX: selfPos?.x ?? null,
    selfY: selfPos?.y ?? null,
  });
  dropPanelEl.hidden = !dropPanel.open;
  if (!dropPanel.open) {
    dropUi.signature = ""; return;
  }
  if (!force && dropPanel.signature
      === dropUi.signature) return;
  dropUi.signature = dropPanel.signature;
  dropPanelEl.innerHTML =
    `<div><b>地面掉落</b> `
    + `${esc(dropPanel.summaryText)}`
    + ` <button data-act="close">关闭(8)</button>`
    + (live
        ? ` <button data-act="pickup">拾取选中(15/9)</button>`
          + ` <button data-act="manual">脚下拾取</button>`
        : "")
    + `</div>`
    + `<div class="row">`
    + `${esc(dropPanel.detailText)}</div>`
    + (dropPanel.rows.length
        ? dropPanel.rows.map((r) =>
            `<div class="row" data-pack="${r.packId}"`
            + ` style="cursor:pointer${
                r.packId
                  === dropPanel.selected?.packId
                  ? ";background:rgba(255,180,0,.25)"
                  : ""}">`
            + `${esc(r.display)}</div>`)
            .join("")
        : `<div class="row">地面无掉落</div>`);
}
dropPanelEl.addEventListener("click", (ev) => {
  const rowEl = ev.target.closest("[data-pack]");
  if (rowEl) {
    dropUi.selectedPackId =
      Number(rowEl.dataset.pack);
    updateDropPanel(true); return;
  }
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    dropUi.open = false;
    updateDropPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateDropPanel(true); return; }
  try {
    if (act === "pickup") {
      const packId =
        dropPanel?.selected?.packId;
      if (packId == null) return;
      ses.pickupDrops([packId]);
      live.status = `拾取已发(15/9) packId${packId}`;
    } else if (act === "manual") {
      const pos = ses.selfPos;
      if (!pos) return;
      const res = ses.manualPickup(pos.x, pos.y);
      live.status = res.sent
        ? `脚下拾取已发 packId${res.packId}`
        : res.tip === "not-yet"
          ? "捡取时间未到!"
          : res.tip === "bag-full"
            ? "背包剩余格数不足"
            : "脚下无掉落";
    }
    updateDropPanel(true);
  } catch (e) {
    live.status = `掉落操作失败: ${e.message}`;
  }
});

// ---- 私人交易面板 (src/private_deals_panel.mjs 纯逻辑, 回放/live 共用) ----
const dealsPanelEl =
  document.getElementById("dealspanel");
const dealsUi = {
  open: params.get("deals") === "1",
  selected: null, signature: "" };
let dealsPanel = null;
let dealsTablesWired = null;
function currentDeals() {
  return replay ? replay.privateDeals
    : (live?.transport?.session
         ?.privateDeals ?? null);
}
function wireDealsTables() {
  if (!configTables
      || dealsTablesWired === configTables)
    return;
  dealsTablesWired = configTables;
  replay?.privateDeals.setConfProviders({
    taxConfig: () => configTables.taxConfig(),
    itemView: (id) =>
      configTables.itemView(id),
  });
  live?.transport?.session
    ?.setPrivateDealsTables(configTables);
}
function toggleDealsPanel() {
  dealsUi.open = !dealsUi.open;
  // 旧 PrivateDealsWin 打开不拉包,
  // 13/3 服务端推送开窗, 打开不发包
  updateDealsPanel(true);
}
function updateDealsPanel(force = false) {
  if (!entityScene) {
    dealsPanelEl.hidden = true;
    dealsPanel = null; return;
  }
  wireDealsTables();
  dealsPanel = privateDealsPanelStateFor({
    deals: currentDeals(),
    tables: configTables,
    open: dealsUi.open,
    selected: dealsUi.selected,
  });
  dealsPanelEl.hidden = !dealsPanel.open;
  if (!dealsPanel.open) {
    dealsUi.signature = ""; return;
  }
  if (!force && dealsPanel.signature
      === dealsUi.signature) return;
  dealsUi.signature = dealsPanel.signature;
  const rowHtml = (r) =>
    `<div class="row" data-side="${r.side}"`
    + ` data-pos="${r.pos}"`
    + ` style="cursor:pointer${
        dealsPanel.selected?.side === r.side
        && dealsPanel.selected?.pos === r.pos
          ? ";background:rgba(255,180,0,.25)"
          : ""}">${esc(r.display)}</div>`;
  dealsPanelEl.innerHTML =
    `<div><b>私人交易</b> `
    + `${esc(dealsPanel.summaryText)}`
    + ` <button data-act="close">关闭(9)</button>`
    + (live
        ? ` <button data-act="agree">同意邀请</button>`
          + ` <button data-act="refuse">拒绝</button>`
          + ` <button data-act="lock">锁定</button>`
          + ` <button data-act="confirm">确认交易</button>`
          + ` <button data-act="cancel">取消</button>`
        : "")
    + `</div>`
    + (live
        ? `<div class="row">`
          + `<input id="deals-name" placeholder="对方名字">`
          + ` <button data-act="invite">发起邀请</button>`
          + ` <input id="deals-gold" type="number" placeholder="金币" style="width:70px">`
          + ` <button data-act="gold">设金币</button>`
          + ` <input id="deals-yb" type="number" placeholder="元宝" style="width:70px">`
          + ` <button data-act="yb">设元宝</button></div>`
        : "")
    + dealsPanel.invites.map((v) =>
        `<div class="row">${esc(v.display)}</div>`)
        .join("")
    + `<div class="row">`
    + `${esc(dealsPanel.detailText)}</div>`
    + dealsPanel.myRows.map(rowHtml).join("")
    + dealsPanel.otherRows.map(rowHtml).join("");
}
dealsPanelEl.addEventListener("click", (ev) => {
  const rowEl = ev.target.closest("[data-side]");
  if (rowEl) {
    dealsUi.selected = {
      side: rowEl.dataset.side,
      pos: Number(rowEl.dataset.pos) };
    updateDealsPanel(true); return;
  }
  const btn = ev.target.closest("[data-act]");
  if (!btn) return;
  const act = btn.dataset.act;
  if (act === "close") {
    dealsUi.open = false;
    updateDealsPanel(true); return;
  }
  const ses = live?.transport?.session;
  if (!ses) { updateDealsPanel(true); return; }
  try {
    if (act === "invite") {
      const name = document
        .getElementById("deals-name")?.value
        ?.trim() ?? "";
      live.status = ses.inviteTrade(0, name)
        ? `交易邀请已发(13/1) ${name}`
        : "请输入对方名字";
    } else if (act === "agree") {
      live.status =
        ses.replyFirstTradeInvite(true)
          ? "已同意邀请(13/2), 等开窗"
          : "无待处理邀请";
    } else if (act === "refuse") {
      live.status =
        ses.replyFirstTradeInvite(false)
          ? "已拒绝邀请(13/2)"
          : "无待处理邀请";
    } else if (act === "lock") {
      live.status = ses.lockTrade()
        ? "锁定已发(13/5)" : "未在交易";
    } else if (act === "confirm") {
      live.status = ses.confirmTrade()
        ? "确认已发(13/7)"
        : "未交易或未锁定";
    } else if (act === "cancel") {
      ses.cancelTrade();
      live.status = "取消已发(13/6)";
    } else if (act === "gold"
               || act === "yb") {
      const el = document.getElementById(
        act === "gold" ? "deals-gold"
                       : "deals-yb");
      const num = Number(el?.value ?? 0);
      live.status = ses.setTradeMoney(
          act === "gold" ? 1 : 4, num)
        ? `货币已发(13/4) ${num}`
        : "未在交易";
    }
    updateDealsPanel(true);
  } catch (e) {
    live.status = `交易操作失败: ${e.message}`;
  }
});

// ---- 设置面板 (src/setting_panel.mjs 纯逻辑, 回放/live 共用) ----
const settingPanelEl =
  document.getElementById("settingpanel");
const settingUi = {
  open: params.get("setting") === "1",
  selected: null, signature: "" };
let settingPanel = null;
let settingTablesWired = null;
function currentSetting() {
  return replay ? replay.setting
    : (live?.transport?.session
         ?.setting ?? null);
}
function wireSettingTables() {
  if (!configTables
      || settingTablesWired === configTables)
    return;
  settingTablesWired = configTables;
  replay?.setting.setConfProviders({
    itemSettingRows: () =>
      configTables.itemSettingRows(),
    recyclingSettingRows: () =>
      configTables.recyclingSettingRows(),
    itemView: (id) =>
      configTables.itemView(id),
  });
  live?.transport?.session
    ?.setSettingTables(configTables);
}
function toggleSettingPanel() {
  settingUi.open = !settingUi.open;
  // 旧 SetUpView 打开不拉包,
  // 快捷键进图已拉/17/3 推送
  updateSettingPanel(true);
}
function updateSettingPanel(force = false) {
  if (!entityScene) {
    settingPanelEl.hidden = true;
    settingPanel = null; return;
  }
  wireSettingTables();
  settingPanel = settingPanelStateFor({
    setting: currentSetting(),
    tables: configTables,
    open: settingUi.open,
    selected: settingUi.selected,
  });
  settingPanelEl.hidden = !settingPanel.open;
  if (!settingPanel.open) {
    settingUi.signature = ""; return;
  }
  if (!force && settingPanel.signature
      === settingUi.signature) return;
  settingUi.signature = settingPanel.signature;
  const switchHtml = (r) =>
    `<div class="row" data-group="${r.group}"`
    + ` data-sendkey="${r.sendKey}"`
    + ` data-on="${r.on ? 1 : 0}"`
    + ` style="cursor:pointer${live
        ? "" : ";cursor:default"}"`
    + ` title="${live
        ? "点击切换发17/4" : ""}">`
    + `${esc(r.display)}</div>`;
  settingPanelEl.innerHTML =
    `<div><b>设置</b> `
    + `${esc(settingPanel.summaryText)}`
    + ` <button data-act="close">关闭(0)</button>`
    + (live
        ? ` <button data-act="toggle-human">`
          + `切换显示人物(17/4)</button>`
          + ` <button data-act="reset">`
          + `恢复基础页默认(17/6)</button>`
          + ` <button data-act="pick-all">`
          + `拾取全选(17/7)</button>`
          + ` <button data-act="mark-all">`
          + `标记全选(17/7)</button>`
        : "")
    + `</div>`
    + `<div class="row">`
    + `${esc(settingPanel.detailText)}</div>`
    + settingPanel.keyRows.map((r) =>
        `<div class="row">${esc(r.display)}</div>`)
        .join("")
    + settingPanel.groups.map((g) =>
        `<div class="row"><b>${esc(g.display)}</b></div>`
        + g.switchRows.map(switchHtml).join("")
        + g.valueRows.map((r) =>
            `<div class="row">${esc(r.display)}</div>`)
            .join(""))
        .join("")
    + `<div class="row">物品行`
    + `${settingPanel.itemSummary.total}`
    + ` 拾取${settingPanel.itemSummary.pickCount}`
    + ` 标记${settingPanel.itemSummary.markCount}`
    + ` (前30行)</div>`
    + settingPanel.itemRows.slice(0, 30)
        .map((r) =>
          `<div class="row">${esc(r.display)}</div>`)
        .join("");
}
settingPanelEl.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-act]");
  const ses = live?.transport?.session;
  if (btn?.dataset.act === "close") {
    settingUi.open = false;
    updateSettingPanel(true); return;
  }
  if (!ses) return;
  try {
    if (btn) {
      const act = btn.dataset.act;
      if (act === "toggle-human") {
        const on = currentSetting()
          ?.getValue(1, 1);
        ses.setSettingSwitch(1, 1, on ? 0 : 1);
        live.status = "显示人物切换已发(17/4)";
      } else if (act === "reset") {
        ses.resetSettingPage(0);
        live.status = "恢复基础页默认已发(17/6)";
      } else if (act === "pick-all") {
        ses.setItemSelectAll(0, 1);
        live.status = "拾取全选已发(17/7)";
      } else if (act === "mark-all") {
        ses.setItemSelectAll(1, 1);
        live.status = "标记全选已发(17/7)";
      }
      updateSettingPanel(true); return;
    }
    const rowEl = ev.target
      .closest("[data-group]");
    if (rowEl) {
      const group = Number(rowEl.dataset.group);
      const sendKey =
        Number(rowEl.dataset.sendkey);
      const on = rowEl.dataset.on === "1";
      settingUi.selected = { group, sendKey };
      ses.setSettingSwitch(
        group, sendKey, on ? 0 : 1);
      live.status =
        `设置开关已发(17/4) 组${group} key${sendKey}`;
      updateSettingPanel(true);
    }
  } catch (e) {
    live.status = `设置操作失败: ${e.message}`;
  }
});

// ---- 锻造面板 (src/forge_panel.mjs 纯逻辑, 回放/live 共用) ----
const forgePanelEl =
  document.getElementById("forgepanel");
const forgeUi = {
  open: params.get("forge") === "1",
  selected: null, signature: "" };
let forgePanel = null;
let forgeTablesWired = null;
function currentForge() {
  return replay ? replay.forge
    : (live?.transport?.session
         ?.forge ?? null);
}
function wireForgeTables() {
  if (!configTables
      || forgeTablesWired === configTables)
    return;
  forgeTablesWired = configTables;
  replay?.forge.setConfProviders({
    itemView: (id) =>
      configTables.itemView(id),
    mergeTotalRows: () =>
      configTables.mergeTotalRows(),
    mergeSecRows: (id) =>
      configTables.mergeSecRows(id),
    itemMergeRows: (id, index) =>
      configTables.itemMergeRows(
        id, index),
    itemMergeGroups: (id) =>
      configTables.itemMergeGroups(id),
    forgeConfigRow: (id) =>
      configTables.forgeConfigRow(id),
    ybRecoverRows: () =>
      configTables.ybRecoverRows(),
    refiningMaterials: (id) =>
      configTables.refiningMaterials(id),
  });
  live?.transport?.session
    ?.setForgeTables(configTables);
}
function toggleForgePanel() {
  forgeUi.open = !forgeUi.open;
  // 旧 ForgeView 打开拉 19/3、
  // ForgeRecycleView 打开拉 19/7
  const ses = live?.transport?.session;
  if (forgeUi.open && ses
      && ses.state === "in-game") {
    try {
      ses.requestForgeProbability();
      ses.requestForgeRecycleList();
      live.forgeRequested = true;
    } catch (e) {
      live.status = `锻造拉取失败: ${e.message}`;
    }
  }
  updateForgePanel(true);
}
function updateForgePanel(force = false) {
  if (!entityScene) {
    forgePanelEl.hidden = true;
    forgePanel = null; return;
  }
  wireForgeTables();
  const ses = live?.transport?.session;
  const self = entityScene.store.self;
  const globalData = replay
    ? replay.globalData
    : ses?.globalData;
  const equip = replay ? replay.equip
    : ses?.equip;
  const bag = replay ? replay.bag
    : ses?.bag;
  forgePanel = forgePanelStateFor({
    forge: currentForge(),
    tables: configTables,
    open: forgeUi.open,
    selected: forgeUi.selected,
    level: self?.props.get(
      PROP.AP_LEVEL) ?? null,
    circle: self?.props.get(
      PROP.AP_ACTOR_CIRCLE) ?? null,
    openDay: globalData
      ?.sectionOpenDay ?? null,
    gameMode: params.get("gamemode")
      != null
      ? Number(params.get("gamemode"))
      : null,
    equips: equip
      ? [...equip.equips,
         ...equip.suitEquips] : null,
    bagEquips: bag?.tabs?.[1] ?? null,
  });
  forgePanelEl.hidden = !forgePanel.open;
  if (!forgePanel.open) {
    forgeUi.signature = ""; return;
  }
  if (!force && forgePanel.signature
      === forgeUi.signature) return;
  forgeUi.signature = forgePanel.signature;
  const btn = (act, label, data = "") =>
    live
      ? ` <button data-act="${act}"`
        + `${data}>${label}</button>`
      : "";
  forgePanelEl.innerHTML =
    `<div><b>锻造</b> `
    + `${esc(forgePanel.summaryText)}`
    + ` <button data-act="close">关闭(-)</button>`
    + btn("forge1", "锻造1次(19/2)")
    + btn("forge10", "锻造10次(19/2)")
    + btn("prob", "拉概率档(19/3)")
    + btn("recycle-list", "拉回收(19/7)")
    + `</div>`
    + `<div class="row">`
    + `${esc(forgePanel.detailText)}</div>`
    + forgePanel.menuRows.map((r) =>
        `<div class="row" data-menu="${r.id}"`
        + ` style="cursor:pointer">`
        + `${esc(r.display)}</div>`)
        .join("")
    + forgePanel.secRows.map((r) =>
        `<div class="row" data-sec="${r.index}"`
        + ` style="cursor:pointer">`
        + `${esc(r.display)}</div>`)
        .join("")
    + forgePanel.synthesisRows
        .slice(0, 30).map((r) =>
          `<div class="row">`
          + `${esc(r.display)}`
          + btn("merge1", "合成x1(19/1)",
                ` data-eid="${r.eid}"`)
          + btn("merge10", "合成x10(19/1)",
                ` data-eid="${r.eid}"`)
          + `</div>`).join("")
    + forgePanel.rewardRows.map((r) =>
        `<div class="row">${esc(r.display)}</div>`)
        .join("")
    + forgePanel.historyRows.slice(-10)
        .map((r) =>
          `<div class="row">${esc(r.display)}</div>`)
        .join("")
    + forgePanel.recycleRows.map((r) =>
        `<div class="row">${esc(r.display)}`
        + btn("recycle", "回收(19/6)",
              ` data-id="${r.id}"`)
        + `</div>`).join("")
    + forgePanel.refiningRows
        .slice(0, 20).map((r) =>
          `<div class="row">${esc(r.display)}`
          + btn("refining", "洗炼(19/4)",
                ` data-tab="${r.tab}"`
                + ` data-series="${r.series}"`)
          + btn("replace", "替换(19/5)",
                ` data-tab="${r.tab}"`
                + ` data-series="${r.series}"`)
          + `</div>`).join("")
    + forgePanel.upStarRows
        .slice(0, 20).map((r) =>
          `<div class="row">${esc(r.display)}`
          + btn("upstar", "升星(19/8)",
                ` data-series="${r.series}"`)
          + `</div>`).join("");
}
forgePanelEl.addEventListener("click", (ev) => {
  const btnEl = ev.target.closest("[data-act]");
  const ses = live?.transport?.session;
  if (btnEl?.dataset.act === "close") {
    forgeUi.open = false;
    updateForgePanel(true); return;
  }
  const menuEl = ev.target.closest("[data-menu]");
  if (menuEl) {
    forgeUi.selected = {
      menuId: Number(menuEl.dataset.menu),
      index: null };
    updateForgePanel(true); return;
  }
  const secEl = ev.target.closest("[data-sec]");
  if (secEl) {
    forgeUi.selected = {
      menuId: forgePanel?.selected.menuId,
      index: Number(secEl.dataset.sec) };
    updateForgePanel(true); return;
  }
  if (!ses || !btnEl) return;
  try {
    const act = btnEl.dataset.act;
    const d = btnEl.dataset;
    if (act === "forge1") {
      ses.requestForge(1);
      live.status = "锻造1次已发(19/2)";
    } else if (act === "forge10") {
      ses.requestForge(10);
      live.status = "锻造10次已发(19/2)";
    } else if (act === "prob") {
      ses.requestForgeProbability();
      live.status = "拉概率档已发(19/3)";
    } else if (act === "recycle-list") {
      ses.requestForgeRecycleList();
      live.status = "拉回收状态已发(19/7)";
    } else if (act === "merge1"
               || act === "merge10") {
      const times = act === "merge10"
        ? 10 : 1;
      ses.requestForgeMerge(
        Number(d.eid), times);
      live.status =
        `合成已发(19/1) Eid${d.eid} x${times}`;
    } else if (act === "recycle") {
      ses.requestForgeRecycle(
        Number(d.id));
      live.status =
        `回收已发(19/6) id${d.id}`;
    } else if (act === "refining") {
      ses.requestForgeRefining(
        Number(d.tab), Number(d.series), 0);
      live.status = "洗炼已发(19/4)";
    } else if (act === "replace") {
      ses.requestForgeRefiningReplace(
        Number(d.tab), Number(d.series));
      live.status = "洗炼替换已发(19/5)";
    } else if (act === "upstar") {
      ses.requestForgeUpStar(
        Number(d.series), 0);
      live.status = "升星已发(19/8)";
    }
    updateForgePanel(true);
  } catch (e) {
    live.status = `锻造操作失败: ${e.message}`;
  }
});

// ---- 交易行面板 (src/trade_line_panel.mjs 纯逻辑, 回放/live 共用) ----
const tradePanelEl =
  document.getElementById("tradepanel");
const tradeUi = {
  open: params.get("trade") === "1",
  selectedTab: 0, signature: "" };
let tradePanel = null;
let tradeTablesWired = null;
function currentTradeLine() {
  return replay ? replay.tradeLine
    : (live?.transport?.session
         ?.tradeLine ?? null);
}
function wireTradeTables() {
  if (!configTables
      || tradeTablesWired === configTables)
    return;
  tradeTablesWired = configTables;
  replay?.tradeLine.setConfProviders({
    itemView: (id) =>
      configTables.itemView(id),
    tradeLineTabs: () =>
      configTables.tradeLineTabs(),
    taxConfig: () =>
      configTables.taxConfig(),
    editionConfig: () =>
      configTables.editionConfig(),
  });
  live?.transport?.session
    ?.setTradeLineTables(configTables);
}
function toggleTradePanel() {
  tradeUi.open = !tradeUi.open;
  // 旧 TradeLineWin 打开默认
  // 购买页签拉 27/1
  const ses = live?.transport?.session;
  if (tradeUi.open && ses
      && ses.state === "in-game") {
    try {
      ses.requestTradeBuyList();
      live.tradeRequested = true;
    } catch (e) {
      live.status = `交易行拉取失败: ${e.message}`;
    }
  }
  updateTradePanel(true);
}
function updateTradePanel(force = false) {
  if (!entityScene) {
    tradePanelEl.hidden = true;
    tradePanel = null; return;
  }
  wireTradeTables();
  const ses = live?.transport?.session;
  const bag = replay ? replay.bag
    : ses?.bag;
  tradePanel = tradeLinePanelStateFor({
    tradeLine: currentTradeLine(),
    tables: configTables,
    open: tradeUi.open,
    selectedTab: tradeUi.selectedTab,
    bagItems: bag
      ? bag.tabs.flat() : null,
    nowMs: Date.now(),
  });
  tradePanelEl.hidden = !tradePanel.open;
  if (!tradePanel.open) {
    tradeUi.signature = ""; return;
  }
  if (!force && tradePanel.signature
      === tradeUi.signature) return;
  tradeUi.signature = tradePanel.signature;
  const btn = (act, label, data = "") =>
    live
      ? ` <button data-act="${act}"`
        + `${data}>${label}</button>`
      : "";
  tradePanelEl.innerHTML =
    `<div><b>交易行</b> `
    + `${esc(tradePanel.summaryText)}`
    + ` <button data-act="close">关闭(=)</button>`
    + btn("buy-list", "拉购买(27/1)")
    + btn("selling-list", "拉在售(27/2)")
    + btn("receive-list", "拉领取(27/8)")
    + btn("unsell-all", "全部下架(27/6)")
    + btn("receive-all", "全部领取(27/7)")
    + `</div>`
    + `<div class="row">`
    + `${esc(tradePanel.detailText)}</div>`
    + `<div class="row">`
    + tradePanel.tabRows.map((r) =>
        `<button data-tab="${r.index}"`
        + `${r.selected
            ? " disabled" : ""}>`
        + `${esc(r.display)}</button>`)
        .join(" ")
    + `</div>`
    + tradePanel.buyRows.slice(0, 30)
        .map((r) =>
          `<div class="row">`
          + `${esc(r.display)}`
          + btn("buy", "购买(27/3)",
                ` data-index="${r.index}"`
                + ` data-count="${r.btCount}"`
                + ` data-price="${r.itemPrice}"`)
          + `</div>`).join("")
    + tradePanel.sellingRows.map((r) =>
        `<div class="row">`
        + `${esc(r.display)}`
        + btn("unsell", "下架(27/6)",
              ` data-index="${r.index}"`)
        + `</div>`).join("")
    + tradePanel.receiveRows.map((r) =>
        `<div class="row">`
        + `${esc(r.display)}`
        + btn("receive", "领取(27/7)",
              ` data-index="${r.index}"`)
        + `</div>`).join("")
    + (live
        ? `<div class="row">`
          + `<input id="trade-price" type="number" placeholder="上架价" style="width:90px"></div>`
        : "")
    + tradePanel.sellRows.map((r) =>
        `<div class="row">`
        + `${esc(r.display)}`
        + btn("sell", "上架(27/4)",
              ` data-series="${r.series}"`)
        + `</div>`).join("");
}
tradePanelEl.addEventListener("click", (ev) => {
  const tabEl = ev.target.closest("[data-tab]");
  if (tabEl) {
    tradeUi.selectedTab =
      Number(tabEl.dataset.tab);
    updateTradePanel(true); return;
  }
  const btnEl = ev.target.closest("[data-act]");
  const ses = live?.transport?.session;
  if (btnEl?.dataset.act === "close") {
    tradeUi.open = false;
    updateTradePanel(true); return;
  }
  if (!ses || !btnEl) return;
  try {
    const act = btnEl.dataset.act;
    const d = btnEl.dataset;
    if (act === "buy-list") {
      ses.requestTradeBuyList();
      live.status = "拉购买列表已发(27/1)";
    } else if (act === "selling-list") {
      ses.requestTradeSellingList();
      live.status = "拉在售已发(27/2)";
    } else if (act === "receive-list") {
      ses.requestTradeReceiveList();
      live.status = "拉领取已发(27/8)";
    } else if (act === "buy") {
      ses.requestTradeBuy(
        BigInt(d.index), Number(d.count),
        Number(d.price));
      live.status = "购买已发(27/3)";
    } else if (act === "sell") {
      const price = Number(document
        .getElementById("trade-price")
        ?.value);
      ses.requestTradeSell(
        Number(d.series), price);
      live.status = "上架已发(27/4)";
    } else if (act === "unsell") {
      ses.requestTradeUnsell(
        1, BigInt(d.index));
      live.status = "下架已发(27/6)";
    } else if (act === "unsell-all") {
      ses.requestTradeUnsell(2);
      live.status = "全部下架已发(27/6)";
    } else if (act === "receive") {
      ses.requestTradeReceive(
        1, BigInt(d.index));
      live.status = "领取已发(27/7)";
    } else if (act === "receive-all") {
      ses.requestTradeReceive(2);
      live.status = "全部领取已发(27/7)";
    }
    updateTradePanel(true);
  } catch (e) {
    live.status = `交易行操作失败: ${e.message}`;
  }
});

// ---- 宠物面板 (src/pet_setting_panel.mjs 纯逻辑, 回放/live 共用) ----
const petPanelEl =
  document.getElementById("petpanel");
const petUi = {
  open: params.get("pet") === "1",
  selectedType: null,
  localPetState: 0, signature: "" };
let petPanel = null;
let petTablesWired = null;
function currentPetSetting() {
  return replay ? replay.petSetting
    : (live?.transport?.session
         ?.petSetting ?? null);
}
function wirePetTables() {
  if (!configTables
      || petTablesWired === configTables)
    return;
  petTablesWired = configTables;
  replay?.petSetting.setConfProviders({
    lootPetRows: () =>
      configTables.lootPetRows(),
    lootPetRow: (id) =>
      configTables.lootPetRow(id),
  });
  live?.transport?.session
    ?.setPetSettingTables(configTables);
}
function togglePetPanel() {
  petUi.open = !petUi.open;
  // 旧 RolePetView 打开拉 35/1
  const ses = live?.transport?.session;
  if (petUi.open && ses
      && ses.state === "in-game") {
    try {
      ses.requestPetList();
      live.petRequested = true;
    } catch (e) {
      live.status = `圣宠拉取失败: ${e.message}`;
    }
  }
  updatePetPanel(true);
}
function updatePetPanel(force = false) {
  if (!entityScene) {
    petPanelEl.hidden = true;
    petPanel = null; return;
  }
  wirePetTables();
  const ses = live?.transport?.session;
  const self = entityScene.store.self;
  const globalData = replay
    ? replay.globalData
    : ses?.globalData;
  petPanel = petSettingPanelStateFor({
    petSetting: currentPetSetting(),
    tables: configTables,
    open: petUi.open,
    selectedType: petUi.selectedType,
    propPetState: self?.props.get(
      PROP.PETSTATE) ?? 0,
    pickUpPet: self?.props.get(
      PROP.AP_PICKUPPET) ?? null,
    serverTimeMs: globalData?.loaded?.[8]
      ? globalData.serverTimeMs()
      : null,
    localPetState: petUi.localPetState,
  });
  petPanelEl.hidden = !petPanel.open;
  if (!petPanel.open) {
    petUi.signature = ""; return;
  }
  if (!force && petPanel.signature
      === petUi.signature) return;
  petUi.signature = petPanel.signature;
  const btn = (act, label, data = "") =>
    live
      ? ` <button data-act="${act}"`
        + `${data}>${label}</button>`
      : "";
  petPanelEl.innerHTML =
    `<div><b>宠物/圣宠</b> `
    + `${esc(petPanel.summaryText)}`
    + ` <button data-act="close">关闭([)</button>`
    + btn("list", "拉圣宠(35/1)")
    + (petPanel.groupVisible
        ? btn("toggle-state",
              `${petPanel.petStateLabel
                  ?? "攻/休"}(34/1)`)
          + btn("follow", "召回跟随(34/2)")
        : "")
    + `</div>`
    + `<div class="row">`
    + `${esc(petPanel.detailText)}</div>`
    + petPanel.petRows.map((r) =>
        `<div class="row">`
        + `${esc(r.display)}`
        + (r.goOutVisible
            ? btn("go-out",
                  `${r.goOutLabel}(35/2)`,
                  ` data-id="${r.goOutSendId}"`)
            : "")
        + `</div>`).join("");
}
petPanelEl.addEventListener("click", (ev) => {
  const btnEl = ev.target.closest("[data-act]");
  const ses = live?.transport?.session;
  if (btnEl?.dataset.act === "close") {
    petUi.open = false;
    updatePetPanel(true); return;
  }
  if (!ses || !btnEl) return;
  try {
    const act = btnEl.dataset.act;
    const d = btnEl.dataset;
    if (act === "list") {
      ses.requestPetList();
      live.status = "拉圣宠列表已发(35/1)";
    } else if (act === "toggle-state") {
      petUi.localPetState =
        ses.togglePetState(
          petPanel?.petState
            ?? petUi.localPetState);
      live.status = "宠物状态切换已发(34/1)";
    } else if (act === "follow") {
      ses.requestPetFollow();
      live.status = "召回跟随已发(34/2)";
    } else if (act === "go-out") {
      ses.requestPetGoOut(Number(d.id));
      live.status = "圣宠展示切换已发(35/2)";
    }
    updatePetPanel(true);
  } catch (e) {
    live.status = `宠物操作失败: ${e.message}`;
  }
});

// ---- PK/跨服面板 (src/pk_kuafu_panel.mjs 纯逻辑, 回放/live 共用) ----
const pkKuafuPanelEl =
  document.getElementById("pkpanel");
const pkKuafuUi = {
  open: params.get("pk") === "1",
  signature: "" };
let pkKuafuPanel = null;
function togglePkKuafuPanel() {
  pkKuafuUi.open = !pkKuafuUi.open;
  // 旧打开 PK 下拉/跨服入口
  // 均不拉包, live 同样不拉
  updatePkKuafuPanel(true);
}
function updatePkKuafuPanel(force = false) {
  if (!entityScene) {
    pkKuafuPanelEl.hidden = true;
    pkKuafuPanel = null; return;
  }
  const ses = live?.transport?.session;
  const self = entityScene.store.self;
  const activity = replay
    ? replay.activity : ses?.activity;
  pkKuafuPanel = pkKuafuPanelStateFor({
    pk: replay ? replay.pk
      : (ses?.pk ?? null),
    kuafu: replay ? replay.kuafu
      : (ses?.kuafu ?? null),
    open: pkKuafuUi.open,
    propPkMode: self?.props.get(
      PROP.AP_PK_MODE) ?? null,
    crossServerActID:
      activity?.crossServerActID ?? 0,
  });
  pkKuafuPanelEl.hidden = !pkKuafuPanel.open;
  if (!pkKuafuPanel.open) {
    pkKuafuUi.signature = ""; return;
  }
  if (!force && pkKuafuPanel.signature
      === pkKuafuUi.signature) return;
  pkKuafuUi.signature =
    pkKuafuPanel.signature;
  const btn = (act, label, data = "") =>
    live
      ? ` <button data-act="${act}"`
        + `${data}>${label}</button>`
      : "";
  pkKuafuPanelEl.innerHTML =
    `<div><b>PK/跨服</b> `
    + `${esc(pkKuafuPanel.summaryText)}`
    + ` <button data-act="close">关闭(])</button>`
    + btn("cycle",
          `循环切换→${pkKuafuPanel.cycleNext}(24/3)`)
    + `</div>`
    + pkKuafuPanel.modeRows.map((r) =>
        `<div class="row">`
        + `${esc(r.display)}`
        + (r.selectable && !r.current
            ? btn("mode", "切换(24/3)",
                  ` data-mode="${r.index}"`)
            : "")
        + `</div>`).join("")
    + `<div class="row">`
    + `${esc(pkKuafuPanel.kuafuText)}`
    + btn("kuafu",
          `${pkKuafuPanel.goLabel}(33/1)`)
    + `</div>`;
}
pkKuafuPanelEl.addEventListener("click", (ev) => {
  const btnEl = ev.target.closest("[data-act]");
  const ses = live?.transport?.session;
  if (btnEl?.dataset.act === "close") {
    pkKuafuUi.open = false;
    updatePkKuafuPanel(true); return;
  }
  if (!ses || !btnEl) return;
  try {
    const act = btnEl.dataset.act;
    if (act === "mode") {
      ses.requestPkMode(
        Number(btnEl.dataset.mode));
      live.status = "PK模式切换已发(24/3)";
    } else if (act === "cycle") {
      ses.cyclePkMode(
        pkKuafuPanel?.currentMode);
      live.status = "PK模式循环已发(24/3)";
    } else if (act === "kuafu") {
      ses.requestKuafuApply();
      live.status =
        "跨服申请已发(33/1, 成功不自动连)";
    }
    updatePkKuafuPanel(true);
  } catch (e) {
    live.status = `PK/跨服操作失败: ${e.message}`;
  }
});

let fpsAvg = 0;
let hudAt = 0;
app.ticker.add((ticker) => {
  const now = performance.now();
  const dt = Math.min(ticker.deltaMS, 100) / 1000;
  fpsAvg = fpsAvg ? fpsAvg * 0.95 + ticker.FPS * 0.05 : ticker.FPS;

  checkSkinRebuild(now);
  if (replay) {
    stepReplay(dt, now);
  } else if (live) {
    stepLiveMove(now);
    stepEntityViews(now);
  } else {
  let vx = (keys.has("d") || keys.has("arrowright") ? 1 : 0)
    - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let vy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0)
    - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  // 注:字母 a/s/w/d 与动作码无关,仅移动;动作码走数字键
  if (vx || vy) {
    const len = Math.hypot(vx, vy);
    const walk = keys.has("shift");
    const speed = walk ? 140 : 320;
    hero.x = Math.min(Math.max(hero.x + (vx / len) * speed * dt, 0), grid.widthPx);
    hero.y = Math.min(Math.max(hero.y + (vy / len) * speed * dt, 0), grid.heightPx);
    hero.dir = dirFromVector(vx, vy);
    playAction(hero, walk ? "w" : "r", now);
    oneShotUntil = 0;
  } else if (!oneShotUntil || now > oneShotUntil) {
    if (!LOOP_CODES.has(hero.code) || hero.code === "w" || hero.code === "r") {
      playAction(hero, "s", now);
    }
    oneShotUntil = 0;
  }

  if (stepEntity(hero, now) && !LOOP_CODES.has(hero.code)) {
    playAction(hero, "s", now);
    oneShotUntil = 0;
  }
  for (const c of clones) stepEntity(c, now);
  }

  const cam = cameraFor(entityScene ? entityFocus() : hero, { w: app.screen.width, h: app.screen.height },
    { w: grid.widthPx, h: grid.heightPx });
  world.position.set(-cam.x, -cam.y);
  syncTiles(cam);

  if (now - hudAt > 250) {
    hudAt = now;
    updateGameHud();
    updateBagPanel();
    updateRolePanel();
    updateChatPanel();
    updateTaskPanel();
    updateTeamPanel();
    updateGuildPanel();
    updateActivityPanel();
    updateFriendPanel();
    updateMailPanel();
    updateTitlePanel();
    updateFashionPanel();
    updateSoulPanel();
    updateAchievePanel();
    updateShopPanel();
    updateCirclePanel();
    updateBlessPanel();
    updateStrengthenPanel();
    updateBossPanel();
    updateGhostPanel();
    updateWarehousePanel();
    updateGlobalPanel();
    updateFubenPanel();
    updateDropPanel();
    updateDealsPanel();
    updateSettingPanel();
    updateForgePanel();
    updateTradePanel();
    updatePetPanel();
    updatePkKuafuPanel();
    hud.textContent = entityScene
      ? `FPS ${fpsAvg.toFixed(1)}  瓦片 ${loadedTiles.size}(加载中 ${tilesLoading})  实体 ${entityScene.views.size}\n`
        + (replay
          ? `回放 ${replay.name} ${replay.index}/${replay.frames.length}${replay.done ? " 完成" : ""}  地图 ${manifest.map.name} ${mapNotice}\n${configNotice}\n${iconNotice}\n${skinNotice ? `${skinNotice}\n` : ""}`
          : `live ${live.transport?.state ?? "未连接"}  ${live.status}  清单地图 ${manifest.map.name}\n`
            + `WASD 移动(Shift 走)  F/点击 锁怪  1-6 技能  B 背包  C 角色  T 任务  G 队伍  H/Enter 聊天\n`)
        + [...entityScene.views.values()].slice(0, 8)
            .map((vs) => `${vs.view.name} (${vs.view.gx},${vs.view.gy}) dir${vs.view.dir} ${vs.action || ""}`).join("\n")
      : `FPS ${fpsAvg.toFixed(1)}  瓦片 ${loadedTiles.size}(加载中 ${tilesLoading})  实体 ${1 + clones.length}\n`
        + `地图 ${manifest.map.name} ${grid.cols}x${grid.rows}  位置 ${hero.x.toFixed(0)},${hero.y.toFixed(0)}  ${configNotice}\n`
        + (skinNotice ? `${skinNotice}\n` : "")
        + `方向 ${hero.dir}  动作 ${hero.action}  帧 ${hero.frame}\n`
        + `WASD 移动(Shift 走)  1-6 动作 a/c/h/d/s/s1  空格 300 分身`;
  }
  window.__slice = {
    fps: fpsAvg, tiles: loadedTiles.size, tilesLoading,
    entities: 1 + clones.length, action: hero.action, frame: hero.frame,
    dir: hero.dir, x: hero.x, y: hero.y,
    map: manifest.map.name, mapNotice, cols: grid.cols, rows: grid.rows,
    actions: actionNames.size, backend: app.renderer.name,
    config: configInfo, icons: iconInfo, skin: skinInfo,
    ...(entityScene ? {
      ...(replay ? { replay: replay.name, replayIndex: replay.index,
        replayTotal: replay.frames.length, replayDone: replay.done } : {}),
      ...(live ? { live: true, sessionState: live.transport?.state ?? null,
        status: live.status } : {}),
      entities: entityScene.views.size, gameHud,
      bagPanel: bagPanel && {
        open: bagPanel.open, loaded: bagPanel.loaded,
        activeTab: bagPanel.activeTab,
        tabs: bagPanel.tabs.map((t) => ({ label: t.label, used: t.used, gridNum: t.gridNum })),
        cells: bagPanel.cells.length,
        filled: bagPanel.cells.filter((c) => !c.empty).length,
        selected: bagPanel.selected?.name ?? null,
        summaryText: bagPanel.summaryText,
      },
      chatPanel: chatPanel && {
        open: chatPanel.open, activeTab: chatPanel.activeTab,
        tabs: chatPanel.tabs.map((t) => ({ label: t.label, count: t.count })),
        lines: chatPanel.lines.map((l) => l.display),
        total: chatPanel.total, summaryText: chatPanel.summaryText,
      },
      rolePanel: rolePanel && {
        open: rolePanel.open, loaded: rolePanel.loaded, mode: roleUi.mode,
        other: rolePanel.other ?? null,
        wornCount: rolePanel.wornCount,
        slots: rolePanel.slots.length,
        filled: rolePanel.slots.filter((s) => !s.empty).length,
        identity: rolePanel.identity && {
          name: rolePanel.identity.name, level: rolePanel.identity.level,
          circle: rolePanel.identity.circle,
          jobLabel: rolePanel.identity.jobLabel,
        },
        stats: rolePanel.stats,
        selected: rolePanel.selected?.name ?? null,
        summaryText: rolePanel.summaryText,
      },
      friendPanel: friendPanel && {
        open: friendPanel.open, loaded: friendPanel.loaded,
        loadedTypes: friendPanel.loadedTypes,
        friendRows: friendPanel.friendRows.map((r) => r.display),
        concernRows: friendPanel.concernRows.map((r) => r.display),
        applications: friendPanel.applicationRows.map((r) => r.display),
        summaryText: friendPanel.summaryText,
      },
      mailPanel: mailPanel && {
        open: mailPanel.open, loaded: mailPanel.loaded,
        rows: mailPanel.rows.map((r) => r.display),
        selected: mailPanel.selected?.title ?? null,
        summaryText: mailPanel.summaryText,
      },
      soulPanel: soulPanel && {
        open: soulPanel.open, loaded: soulPanel.loaded,
        rows: soulPanel.rows.map((r) => r.display),
        selected: soulPanel.selected?.name ?? null,
        summaryText: soulPanel.summaryText,
      },
      achievePanel: achievePanel && {
        open: achievePanel.open, loaded: achievePanel.loaded,
        pages: achievePanel.pages,
        rows: achievePanel.rows.map((r) => r.display),
        selected: achievePanel.selected?.name ?? null,
        medal: achievePanel.medal,
        summaryText: achievePanel.summaryText,
      },
      circlePanel: circlePanel && {
        open: circlePanel.open, loaded: circlePanel.loaded,
        rows: circlePanel.rows.map((r) => r.display),
        circleText: circlePanel.circleText,
        meridiansText: circlePanel.meridiansText,
        summaryText: circlePanel.summaryText,
      },
      blessPanel: blessPanel && {
        open: blessPanel.open, level: blessPanel.level,
        rows: blessPanel.rows.map((r) => r.display),
        detailText: blessPanel.detailText,
        canBless: blessPanel.canBless,
        canAuto: blessPanel.canAuto,
        summaryText: blessPanel.summaryText,
      },
      warehousePanel: warehousePanel && {
        open: warehousePanel.open,
        loaded: warehousePanel.loaded,
        activeTab: warehousePanel.activeTab,
        tabs: warehousePanel.tabs
          .map((t) => t.display),
        cells: warehousePanel.cells
          .filter((c) => !c.empty)
          .map((c) => c.display),
        detailText: warehousePanel.detailText,
        summaryText: warehousePanel.summaryText,
      },
      fubenPanel: fubenPanel && {
        open: fubenPanel.open,
        fubenID: fubenPanel.fubenID,
        inFuben: fubenPanel.inFuben,
        rows: fubenPanel.rows
          .map((r) => r.display),
        detailText: fubenPanel.detailText,
        summaryText: fubenPanel.summaryText,
      },
      globalPanel: globalPanel && {
        open: globalPanel.open,
        sectionOpenDay: globalPanel.sectionOpenDay,
        roleCircleRows: globalPanel.roleCircleRows
          .map((r) => r.display),
        nearRows: globalPanel.nearRows
          .map((r) => r.display),
        rankRows: globalPanel.rankRows
          .map((r) => r.display),
        systemRows: globalPanel.systemRows
          .map((r) => r.display),
        summaryText: globalPanel.summaryText,
        welfareText: globalPanel.welfareText,
      },
      ghostPanel: ghostPanel && {
        open: ghostPanel.open, loaded: ghostPanel.loaded,
        rows: ghostPanel.rows.map((r) => r.display),
        detailText: ghostPanel.detailText,
        summaryText: ghostPanel.summaryText,
      },
      bossPanel: bossPanel && {
        open: bossPanel.open, loaded: bossPanel.loaded,
        tabs: bossPanel.tabs.map((t) => t.mold),
        rows: bossPanel.rows.map((r) => r.display),
        detailText: bossPanel.detailText,
        summaryText: bossPanel.summaryText,
      },
      activityPanel: activityPanel && {
        open: activityPanel.open, loaded: activityPanel.loaded,
        actRows: activityPanel.actRows.map((r) => r.display),
        pRows: activityPanel.pRows.map((r) => r.display),
        summaryText: activityPanel.summaryText,
      },
      teamPanel: teamPanel && {
        open: teamPanel.open, loaded: teamPanel.loaded,
        rows: teamPanel.rows.map((r) => r.display),
        nearRows: teamPanel.nearRows.map((r) => r.display),
        applications: teamPanel.applicationRows.map((r) => r.display),
        invites: teamPanel.inviteRows.map((r) => r.display),
        summaryText: teamPanel.summaryText,
      },
      taskPanel: taskPanel && {
        open: taskPanel.open, loaded: taskPanel.loaded,
        rows: taskPanel.rows.map((r) => r.display),
        main: taskPanel.main?.display ?? null,
        summaryText: taskPanel.summaryText,
      },
      settingPanel: settingPanel && {
        open: settingPanel.open,
        loaded: settingPanel.loaded,
        settingsLoaded:
          settingPanel.settingsLoaded,
        keyRows: settingPanel.keyRows
          .map((r) => r.display),
        groups: settingPanel.groups
          .map((g) => g.display),
        itemSummary: settingPanel.itemSummary,
        summaryText: settingPanel.summaryText,
        detailText: settingPanel.detailText,
      },
      forgePanel: forgePanel && {
        open: forgePanel.open,
        loaded: forgePanel.loaded,
        probabilityID:
          forgePanel.probabilityID,
        menuRows: forgePanel.menuRows
          .map((r) => r.display),
        synthesisRows: forgePanel
          .synthesisRows
          .map((r) => r.display),
        recycleRows: forgePanel
          .recycleRows
          .map((r) => r.display),
        summaryText: forgePanel.summaryText,
        detailText: forgePanel.detailText,
      },
      tradePanel: tradePanel && {
        open: tradePanel.open,
        loaded: tradePanel.loaded,
        isRed: tradePanel.isRed,
        getMoney: tradePanel.getMoney,
        tabRows: tradePanel.tabRows
          .map((r) => r.display),
        buyRows: tradePanel.buyRows
          .map((r) => r.display),
        sellingRows: tradePanel
          .sellingRows
          .map((r) => r.display),
        receiveRows: tradePanel
          .receiveRows
          .map((r) => r.display),
        summaryText: tradePanel.summaryText,
        detailText: tradePanel.detailText,
      },
      petPanel: petPanel && {
        open: petPanel.open,
        loaded: petPanel.loaded,
        petNum: petPanel.petNum,
        groupVisible: petPanel.groupVisible,
        petState: petPanel.petState,
        petRows: petPanel.petRows
          .map((r) => r.display),
        summaryText: petPanel.summaryText,
        detailText: petPanel.detailText,
      },
      viewList: [...entityScene.views.values()].map((vs) => ({
        name: vs.view.name, kind: vs.view.kind, gx: vs.view.gx, gy: vs.view.gy,
        x: vs.view.x, y: vs.view.y, dir: vs.view.dir, dead: vs.view.dead,
        layers: [...vs.layers.values()].map((ls) => ({
          file: ls.file, action: ls.action,
          hasTexture: !!ls.sprite.texture && ls.frame >= 0 })),
        hasTexture: [...vs.layers.values()]
          .some((ls) => !!ls.sprite.texture && ls.frame >= 0),
      })),
    } : {}),
  };
});
playAction(hero, "s", performance.now());
