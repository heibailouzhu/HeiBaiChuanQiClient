// 本地核对单份皮肤的绘制清单: 节点/Image/source 命中与缺失/
// 矩形越界/sizeKnown=false。图集帧尺寸 (sourceW/H) 从 sheet JSON
// 读作 intrinsic, 与切片渲染同一口径。
// 用法: node engine/tools/check_skin_view.mjs <web资源根> [皮肤相对路径] [items=N]
//   items=N 给每个 List/TabBar 喂 N 个空运行时项展开核对 (缺省无数据)
//   buffs=sample / achieve=sample / detail=sample /
//     mail=sample / friend=sample[0-5|-empty] /
//     team=sample[0-3|-empty] / guild=sample[0-5|-empty] /
//     bag=sample[0-2|-empty] /
//     warehouse=sample[0-4|-empty] /
//     shop=sample[0-6|-empty] / role=sample[-empty] /
//     title=sample[-empty|2] /
//     strengthen=sample[-empty] /
//     fashion=sample[0-2|-empty] /
//     bless=sample[0-2|-empty] /
//     circle=sample[0-2|-empty] /
//     meridian=sample[0-2|-empty] /
//     skill=sample[0-2|-empty] /
//     ghost=sample[0-3|-empty] /
//     soldiersoul=sample[0-3|-empty] /
//     task=sample[0-2|-empty] /
//     setting=sample[0-6|-empty] /
//     chat=sample[0-7|-empty] /
//     boss=sample[0-5|-empty] /
//     privatedeals=sample[0-2|-empty] /
//     rolepet=sample[0-3|-empty] /
//     rule=sample[0-2|-empty] /
//     fuli4366=sample[0-2|-empty] /
//     tradeline=sample[0-3|-empty] /
//     fuben=sample[0-4|-empty] /
//     activitycopies=sample[0-2|-empty] /
//     worship=sample[0-2|-empty] /
//     rank=sample[0-2|-empty] /
//     flyshoes=sample[0-2|-empty] /
//     vip=sample[0-2|-empty] /
//     cumulativeonline=sample[0-2|-empty] /
//     donationrank=sample[0-2|-empty] /
//     firstcharge=sample[0-2|-empty] /
//     secondcharge=sample[0-2|-empty] /
//     onlinerewards=sample[0-2|-empty] /
//     secretland=sample[0-2|-empty] /
//     autorevive=sample[0-2|-empty] /
//     mapmax=sample[0-2|-empty] /
//     mapmini=sample[0-2|-empty] /
//     call=sample[0-2|-empty] /
//     violent=sample[0-2|-empty] /
//     bossbox=sample[0-2|-empty] /
//     washredname=sample[0-2|-empty] /
//     shabakrewards=sample[0-2|-empty] /
//     npc=sample[0-2|-empty] /
//     recharge=sample[0-2|-empty] /
//     rechargegamecat=sample[0-2|-empty] /
//     rechargerequest=sample[0-2|-empty] /
//     recharge4366=sample[0-2|-empty] /
//     rechargeqrcode=sample[0-2|-empty] /
//     rechargeqq=sample[0-2|-empty] /
//     rechargef1=sample[0-2|-empty] /
//     forge=sample[0-2|-empty] /
//     forgerecord=sample[0-2|-empty] /
//     forgerecycle=sample[0-2|-empty] /
//     forgerefining=sample[0-2|-empty] /
//     forgeupstar=sample[0-2|-empty] /
//     forgesynthesis=sample[0-2|-empty] /
//     forgewin=sample[0-2|-empty] /
//     baptismwin=sample[0-2|-empty] /
//     recyclewin=sample[0-2|-empty] /
//     tipsskilldesc=sample[0-2|-empty] /
//     tipsmoney=sample[0-2|-empty] /
//     tipsbuff=sample[0-2|-empty] /
//     tipsdrop=sample[0-2|-empty] /
//     tipslookrewards=sample[0-2|-empty] /
//     tipssoldiersoul=sample[0-2|-empty] /
//     tipsactor=sample[0-2|-empty] /
//     tipsbossrefresh=sample[0-2|-empty] /
//     tipsuseitem=sample[0-2|-empty] /
//     tipsuseitem2=sample[0-2|-empty] /
//     tipsgoodequip=sample[0-2|-empty] /
//     tipsequipfashion=sample[0-2|-empty] /
//     tipsinsuffresources=sample[0-2|-empty] /
//     tipsequipcontrast=sample[0-2|-empty] /
//     tipsstarlevel=sample[0-2|-empty] /
//     tipsattritem=sample[0-2|-empty] /
//     tipsequip=sample[0-6|-empty] /
//     getprops=sample[0-2|-empty] /
//     gaimitem=sample[0-2|-empty] /
//     giftselect=sample[0-2|-empty] /
//     giftshow=sample[0-2|-empty] /
//     commondialog=sample[0-2|-empty] /
//     commontarbtn=sample[0-2|-empty] /
//     circletips=sample[0-2|-empty] /
//     commonview=sample[0-2|-empty] /
//     versionupdate=sample[0-2|-empty] /
//     activitycommon=sample[0-2|-empty] /
//     yyfuli=sample[0-2|-empty] /
//     yywxgift=sample[0-2|-empty] /
//     yylobby=sample[0-2|-empty] /
//     yymember=sample[0-2|-empty] /
//     yychaowan=sample[0-2|-empty] /
//     qqlobby=sample[0-2|-empty] /
//     qqvipfuli=sample[0-2|-empty] /
//     fuli360=sample[0-2|-empty] /
//     fuli7game=sample[0-2|-empty] /
//     fulisogou=sample[0-2|-empty] /
//     fulisogoumicro=sample[0-2|-empty] /
//     ku25supervip=sample[0-2|-empty] /
//     vipcode=sample[0-2|-empty]:
//     真实 config.xml 配置
//     + 合成条目喂 MainBottom / AchievementViewSkin
//     / AchievementDetailedViewSkin / MailSkin /
//     FriendViewSkin / TeamViewSkin / GuildInfoViewSkin /
//     BagViewSkin / WarehouseWinSkin / ShopViewSkin
//     / RoleViewSkin / TitleViewSkin(2)
//     / StrengthenSkin / FashionSkin
//     核对赋值 (friend/team/guild/bag/warehouse/shop
//     后缀选页签,
//     -empty 为空列表)
//   例: node engine/tools/check_skin_view.mjs ../HeiBaiChuanQi/deploy/web/www/web
//       默认皮肤 resource/eui_skins/web/main/MainBottomSkin.exml
// 皮肤与资源本体不入仓, 本工具只读本地真实文件出统计, 不连服务器。
import { readFileSync, existsSync, readdirSync, openSync,
  readSync, closeSync } from "node:fs";
import { join } from "node:path";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList, summarizeDrawList, scale9Slices,
  remeasureAssignedLabels, remeasureAssignedImages,
  imageSizeFromHeader } from "../src/skin_view.mjs";
import { parseEgretSheet } from "../src/icon_atlas.mjs";
import { applyMainBottomButtonIcons }
  from "../src/main_button_icons.mjs";
import { mainBottomBuffData, AckList, mainBottomListItemsFor,
  applyMainBottomListData } from "../src/main_bottom_data.mjs";
import { parseConfigPackage } from "../src/config_package.mjs";
import { AchievementStore } from "../src/achievement.mjs";
import { Writer, Reader } from "../src/codec.mjs";
import { MailStore } from "../src/mail.mjs";
import { mailSkinData, mailListItemsFor, applyMailSkinData }
  from "../src/mail_skin_data.mjs";
import { FriendStore } from "../src/friend.mjs";
import { friendSkinData, friendListItemsFor,
  applyFriendSkinData } from "../src/friend_skin_data.mjs";
import { TeamStore } from "../src/team.mjs";
import { teamSkinData, teamListItemsFor,
  applyTeamSkinData } from "../src/team_skin_data.mjs";
import { GuildStore } from "../src/guild.mjs";
import { guildSkinData, guildListItemsFor,
  applyGuildSkinData } from "../src/guild_skin_data.mjs";
import { BagStore } from "../src/bag.mjs";
import { bagSkinData, bagListItemsFor, applyBagSkinData }
  from "../src/bag_skin_data.mjs";
import { WarehouseStore } from "../src/warehouse.mjs";
import { warehouseSkinData, warehouseListItemsFor,
  applyWarehouseSkinData }
  from "../src/warehouse_skin_data.mjs";
import { ShopStore } from "../src/shop.mjs";
import { shopSkinData, shopListItemsFor,
  applyShopSkinData } from "../src/shop_skin_data.mjs";
import { EquipStore } from "../src/equip.mjs";
import { PROP } from "../src/entity.mjs";
import { roleSkinData, roleListItemsFor,
  applyRoleSkinData } from "../src/role_skin_data.mjs";
import { TitleStore } from "../src/title.mjs";
import { titleSkinData, titleListItemsFor,
  applyTitleSkinData } from "../src/title_skin_data.mjs";
import { StrengthenStore } from "../src/strengthen.mjs";
import { strengthenSkinData, strengthenListItemsFor,
  applyStrengthenSkinData }
  from "../src/strengthen_skin_data.mjs";
import { FashionStore } from "../src/fashion.mjs";
import { fashionSkinData, fashionListItemsFor,
  applyFashionSkinData }
  from "../src/fashion_skin_data.mjs";
import { BlessStore } from "../src/bless.mjs";
import { blessSkinData, blessListItemsFor,
  applyBlessSkinData }
  from "../src/bless_skin_data.mjs";
import { circleSkinData, circleListItemsFor,
  applyCircleSkinData }
  from "../src/circle_skin_data.mjs";
import { meridianSkinData, meridianListItemsFor,
  applyMeridianSkinData }
  from "../src/meridian_skin_data.mjs";
import { skillSkinData, skillListItemsFor,
  applySkillSkinData }
  from "../src/skill_skin_data.mjs";
import { GhostStore } from "../src/ghost.mjs";
import { ghostSkinData, ghostListItemsFor,
  applyGhostSkinData }
  from "../src/ghost_skin_data.mjs";
import { SoldierSoulStore }
  from "../src/soldier_soul.mjs";
import { soldierSoulSkinData,
  soldierSoulListItemsFor,
  applySoldierSoulSkinData }
  from "../src/soldier_soul_skin_data.mjs";
import { TaskStore } from "../src/task.mjs";
import { taskSkinData, taskListItemsFor,
  applyTaskSkinData } from "../src/task_skin_data.mjs";
import { SettingStore } from "../src/setting.mjs";
import { settingSkinData, settingListItemsFor,
  applySettingSkinData }
  from "../src/setting_skin_data.mjs";
import { ChatStore } from "../src/chat.mjs";
import { chatSkinData, chatListItemsFor,
  applyChatSkinData } from "../src/chat_skin_data.mjs";
import { BossStore } from "../src/boss.mjs";
import { bossSkinData, bossListItemsFor,
  applyBossSkinData } from "../src/boss_skin_data.mjs";
import { PrivateDealsStore }
  from "../src/private_deals.mjs";
import { privateDealsSkinData,
  privateDealsListItemsFor,
  applyPrivateDealsSkinData }
  from "../src/private_deals_skin_data.mjs";
import { PetSettingStore }
  from "../src/pet_setting.mjs";
import { rolePetSkinData,
  rolePetListItemsFor,
  applyRolePetSkinData }
  from "../src/role_pet_skin_data.mjs";
import { ruleSkinData, ruleListItemsFor,
  applyRuleSkinData }
  from "../src/rule_skin_data.mjs";
import { fuli4366SkinData,
  fuli4366ListItemsFor,
  applyFuli4366SkinData }
  from "../src/fuli4366_skin_data.mjs";
import { tradeLineSkinData,
  tradeLineListItemsFor,
  applyTradeLineSkinData }
  from "../src/trade_line_skin_data.mjs";
import { fubenSkinData, fubenListItemsFor,
  applyFubenSkinData }
  from "../src/fuben_skin_data.mjs";
import { activityCopiesSkinData,
  activityCopiesListItemsFor,
  applyActivityCopiesSkinData }
  from "../src/activity_copies_skin_data.mjs";
import { worshipSkinData,
  worshipListItemsFor,
  applyWorshipSkinData }
  from "../src/worship_skin_data.mjs";
import { rankSkinData,
  rankListItemsFor,
  applyRankSkinData }
  from "../src/rank_skin_data.mjs";
import { rankTypeForBtn }
  from "../src/rank.mjs";
import { flyShoesSkinData,
  flyShoesListItemsFor,
  applyFlyShoesSkinData }
  from "../src/flyshoes_skin_data.mjs";
import { cumulativeOnlineSkinData,
  cumulativeOnlineListItemsFor,
  applyCumulativeOnlineSkinData }
  from "../src/cumulative_online_skin_data.mjs";
import { donationRankSkinData,
  donationRankListItemsFor,
  applyDonationRankSkinData }
  from "../src/donation_rank_skin_data.mjs";
import { firstChargeSkinData,
  firstChargeListItemsFor,
  applyFirstChargeSkinData }
  from "../src/first_charge_skin_data.mjs";
import { secondChargeSkinData,
  secondChargeListItemsFor,
  applySecondChargeSkinData }
  from "../src/second_charge_skin_data.mjs";
import { onlineRewardsSkinData,
  onlineRewardsListItemsFor,
  applyOnlineRewardsSkinData }
  from "../src/online_rewards_skin_data.mjs";
import { secretLandSkinData,
  secretLandListItemsFor,
  applySecretLandSkinData }
  from "../src/secret_land_skin_data.mjs";
import { autoReviveSkinData,
  autoReviveListItemsFor,
  applyAutoReviveSkinData }
  from "../src/auto_revive_skin_data.mjs";
import { mapMaxSkinData,
  mapMaxListItemsFor,
  applyMapMaxSkinData }
  from "../src/map_max_skin_data.mjs";
import { mapMiniSkinData,
  mapMiniListItemsFor,
  applyMapMiniSkinData }
  from "../src/map_mini_skin_data.mjs";
import { callSkinData,
  callListItemsFor,
  applyCallSkinData }
  from "../src/call_skin_data.mjs";
import { violentSkinData,
  violentListItemsFor,
  applyViolentSkinData }
  from "../src/violent_skin_data.mjs";
import { bossBoxSkinData,
  bossBoxListItemsFor,
  applyBossBoxSkinData }
  from "../src/boss_box_skin_data.mjs";
import { washRedNameSkinData,
  washRedNameListItemsFor,
  applyWashRedNameSkinData }
  from "../src/wash_red_name_skin_data.mjs";
import { shabakRewardsSkinData,
  shabakRewardsListItemsFor,
  applyShabakRewardsSkinData }
  from "../src/shabak_rewards_skin_data.mjs";
import { npcSkinData, npcListItemsFor,
  applyNpcSkinData }
  from "../src/npc_skin_data.mjs";
import { rechargeSkinData,
  rechargeListItemsFor,
  applyRechargeSkinData }
  from "../src/recharge_skin_data.mjs";
import { rechargeGameCatSkinData,
  rechargeGameCatListItemsFor,
  applyRechargeGameCatSkinData }
  from "../src/recharge_gamecat_skin_data.mjs";
import { rechargeRequestSkinData,
  rechargeRequestListItemsFor,
  applyRechargeRequestSkinData }
  from "../src/recharge_request_skin_data.mjs";
import { recharge4366SkinData,
  recharge4366ListItemsFor,
  applyRecharge4366SkinData }
  from "../src/recharge_4366_skin_data.mjs";
import { rechargeQrCodeSkinData,
  rechargeQrCodeListItemsFor,
  applyRechargeQrCodeSkinData }
  from "../src/recharge_qrcode_skin_data.mjs";
import { rechargeQqSkinData,
  rechargeQqListItemsFor,
  applyRechargeQqSkinData }
  from "../src/recharge_qq_skin_data.mjs";
import { rechargeF1SkinData,
  rechargeF1ListItemsFor,
  applyRechargeF1SkinData }
  from "../src/recharge_f1_skin_data.mjs";
import { forgeSkinData,
  forgeListItemsFor,
  applyForgeSkinData }
  from "../src/forge_skin_data.mjs";
import { forgeRecycleSkinData,
  forgeRecycleListItemsFor,
  applyForgeRecycleSkinData }
  from "../src/forge_recycle_skin_data.mjs";
import { forgeRefiningSkinData,
  forgeRefiningListItemsFor,
  applyForgeRefiningSkinData }
  from "../src/forge_refining_skin_data.mjs";
import { forgeUpStarSkinData,
  forgeUpStarListItemsFor,
  applyForgeUpStarSkinData }
  from "../src/forge_upstar_skin_data.mjs";
import { forgeSynthesisSkinData,
  forgeSynthesisListItemsFor,
  applyForgeSynthesisSkinData }
  from "../src/forge_synthesis_skin_data.mjs";
import { forgeWinSkinData,
  forgeWinListItemsFor,
  applyForgeWinSkinData }
  from "../src/forge_win_skin_data.mjs";
import { baptismWinSkinData,
  baptismWinListItemsFor,
  applyBaptismWinSkinData }
  from "../src/baptism_win_skin_data.mjs";
import { recycleWinSkinData,
  recycleWinListItemsFor,
  applyRecycleWinSkinData }
  from "../src/recycle_win_skin_data.mjs";
import { tipsSkillDescSkinData,
  tipsSkillDescListItemsFor,
  applyTipsSkillDescSkinData }
  from "../src/tips_skill_desc_skin_data.mjs";
import { tipsMoneySkinData,
  tipsMoneyListItemsFor,
  applyTipsMoneySkinData }
  from "../src/tips_money_skin_data.mjs";
import { tipsBuffSkinData,
  tipsBuffListItemsFor,
  applyTipsBuffSkinData }
  from "../src/tips_buff_skin_data.mjs";
import { tipsDropSkinData,
  tipsDropListItemsFor,
  applyTipsDropSkinData }
  from "../src/tips_drop_skin_data.mjs";
import { tipsLookRewardsSkinData,
  tipsLookRewardsListItemsFor,
  applyTipsLookRewardsSkinData }
  from "../src/tips_look_rewards_skin_data.mjs";
import { tipsSoldierSoulSkinData,
  tipsSoldierSoulListItemsFor,
  applyTipsSoldierSoulSkinData }
  from "../src/tips_soldier_soul_skin_data.mjs";
import { tipsActorSkinData,
  tipsActorListItemsFor,
  applyTipsActorSkinData }
  from "../src/tips_actor_skin_data.mjs";
import { tipsBossRefreshSkinData,
  tipsBossRefreshListItemsFor,
  applyTipsBossRefreshSkinData }
  from "../src/tips_boss_refresh_skin_data.mjs";
import { tipsUseItemSkinData,
  tipsUseItemListItemsFor,
  applyTipsUseItemSkinData }
  from "../src/tips_use_item_skin_data.mjs";
import { tipsUseItem2SkinData,
  tipsUseItem2ListItemsFor,
  applyTipsUseItem2SkinData }
  from "../src/tips_use_item2_skin_data.mjs";
import { tipsGoodEquipSkinData,
  tipsGoodEquipListItemsFor,
  applyTipsGoodEquipSkinData }
  from "../src/tips_good_equip_skin_data.mjs";
import { tipsEquipFashionSkinData,
  tipsEquipFashionListItemsFor,
  applyTipsEquipFashionSkinData }
  from "../src/tips_equip_fashion_skin_data.mjs";
import { tipsInsuffResourcesSkinData,
  tipsInsuffResourcesListItemsFor,
  applyTipsInsuffResourcesSkinData }
  from "../src/tips_insuff_resources_skin_data.mjs";
import { tipsEquipContrastSkinData,
  tipsEquipContrastListItemsFor,
  applyTipsEquipContrastSkinData }
  from "../src/tips_equip_contrast_skin_data.mjs";
import { tipsStarLevelSkinData,
  tipsStarLevelListItemsFor,
  applyTipsStarLevelSkinData }
  from "../src/tips_star_level_skin_data.mjs";
import { tipsAttrItemSkinData,
  tipsAttrItemListItemsFor,
  applyTipsAttrItemSkinData }
  from "../src/tips_attr_item_skin_data.mjs";
import { tipsEquipSkinData,
  tipsEquipListItemsFor,
  applyTipsEquipSkinData }
  from "../src/tips_equip_skin_data.mjs";
import { getPropsSkinData,
  getPropsListItemsFor,
  applyGetPropsSkinData }
  from "../src/get_props_skin_data.mjs";
import { gaimItemSkinData,
  gaimItemListItemsFor,
  applyGaimItemSkinData }
  from "../src/gaim_item_skin_data.mjs";
import { giftSelectSkinData,
  giftSelectListItemsFor,
  applyGiftSelectSkinData }
  from "../src/common_gift_select_skin_data.mjs";
import { giftShowSkinData,
  giftShowListItemsFor,
  applyGiftShowSkinData }
  from "../src/common_gift_show_skin_data.mjs";
import { commonDialogSkinData,
  commonDialogListItemsFor,
  applyCommonDialogSkinData }
  from "../src/common_dialog_skin_data.mjs";
import { commonTarBtnSkinData,
  commonTarBtnListItemsFor,
  applyCommonTarBtnSkinData }
  from "../src/common_tar_btn_skin_data.mjs";
import { circleTipsSkinData,
  circleTipsListItemsFor,
  applyCircleTipsSkinData }
  from "../src/circle_tips_skin_data.mjs";
import { commonViewSkinData,
  commonViewListItemsFor,
  applyCommonViewSkinData,
  COMMON_VIEW_COMMON217 }
  from "../src/common_view_skin_data.mjs";
import { versionUpdateSkinData,
  versionUpdateListItemsFor,
  applyVersionUpdateSkinData }
  from "../src/version_update_skin_data.mjs";
import { activityCommonSkinData,
  activityCommonListItemsFor,
  applyActivityCommonSkinData }
  from "../src/activity_common_skin_data.mjs";
import { yyPlatformFuliSkinData,
  yyPlatformFuliListItemsFor,
  applyYyPlatformFuliSkinData }
  from "../src/yy_platform_fuli_skin_data.mjs";
import { yyWxGiftSkinData,
  yyWxGiftListItemsFor,
  applyYyWxGiftSkinData }
  from "../src/yy_wx_gift_skin_data.mjs";
import { yyLobbyPrivilegesSkinData,
  yyLobbyPrivilegesListItemsFor,
  applyYyLobbyPrivilegesSkinData }
  from "../src/yy_lobby_privileges_skin_data.mjs";
import { yyMemberSkinData,
  yyMemberListItemsFor,
  applyYyMemberSkinData }
  from "../src/yy_member_skin_data.mjs";
import { yyChaoWanSkinData,
  yyChaoWanListItemsFor,
  applyYyChaoWanSkinData }
  from "../src/yy_chaowan_skin_data.mjs";
import { qqLobbyPrivilegesSkinData,
  qqLobbyListItemsFor,
  applyQqLobbySkinData }
  from "../src/qq_lobby_privileges_skin_data.mjs";
import { qqVipFuLiSkinData,
  qqVipFuLiListItemsFor,
  applyQqVipFuLiSkinData }
  from "../src/qq_vip_fuli_skin_data.mjs";
import { fuli360SkinData,
  fuli360ListItemsFor,
  applyFuli360SkinData }
  from "../src/fuli360_skin_data.mjs";
import { fuli7gameSkinData,
  fuli7gameListItemsFor,
  applyFuli7gameSkinData }
  from "../src/fuli7game_skin_data.mjs";
import { fuliSogouSkinData,
  fuliSogouListItemsFor,
  applyFuliSogouSkinData }
  from "../src/fuli_sogou_skin_data.mjs";
import { fuliSogouMicroSkinData,
  fuliSogouMicroListItemsFor,
  applyFuliSogouMicroSkinData }
  from "../src/fuli_sogou_micro_skin_data.mjs";
import { ku25SuperVipSkinData,
  ku25SuperVipListItemsFor,
  applyKu25SuperVipSkinData }
  from "../src/ku25_super_vip_skin_data.mjs";
import { vipCodeSkinData,
  vipCodeListItemsFor,
  applyVipCodeSkinData }
  from "../src/vip_code_skin_data.mjs";
import { forgeRecordSkinData,
  forgeRecordListItemsFor,
  applyForgeRecordSkinData,
  forgeRecordDesc }
  from "../src/forge_record_skin_data.mjs";
import { vipSkinData,
  vipListItemsFor,
  applyVipSkinData,
  applyVipGaimSkinData }
  from "../src/vip_skin_data.mjs";
import { achievementSkinData, achievementListItemsFor,
  applyAchievementSkinData, achievementDetailSkinData,
  achievementDetailListItemsFor, applyAchievementDetailSkinData }
  from "../src/achievement_skin_data.mjs";

const webRoot = process.argv[2];
if (!webRoot) {
  console.error("用法: node engine/tools/check_skin_view.mjs <web资源根> [皮肤相对路径]");
  process.exit(2);
}
const friendArg = process.argv.find(
  (a) => a.startsWith("friend=sample"));
const teamArg = process.argv.find(
  (a) => a.startsWith("team=sample"));
const guildArg = process.argv.find(
  (a) => a.startsWith("guild=sample"));
const bagArg = process.argv.find(
  (a) => a.startsWith("bag=sample"));
const warehouseArg = process.argv.find(
  (a) => a.startsWith("warehouse=sample"));
const shopArg = process.argv.find(
  (a) => a.startsWith("shop=sample"));
const roleArg = process.argv.find(
  (a) => a.startsWith("role=sample"));
const titleArg = process.argv.find(
  (a) => a.startsWith("title=sample"));
const strengthenArg = process.argv.find(
  (a) => a.startsWith("strengthen=sample"));
const fashionArg = process.argv.find(
  (a) => a.startsWith("fashion=sample"));
const blessArg = process.argv.find(
  (a) => a.startsWith("bless=sample"));
const circleArg = process.argv.find(
  (a) => a.startsWith("circle=sample"));
const meridianArg = process.argv.find(
  (a) => a.startsWith("meridian=sample"));
const skillArg = process.argv.find(
  (a) => a.startsWith("skill=sample"));
const ghostArg = process.argv.find(
  (a) => a.startsWith("ghost=sample"));
const soulArg = process.argv.find(
  (a) => a.startsWith("soldiersoul=sample"));
const taskArg = process.argv.find(
  (a) => a.startsWith("task=sample"));
const settingArg = process.argv.find(
  (a) => a.startsWith("setting=sample"));
const chatArg = process.argv.find(
  (a) => a.startsWith("chat=sample"));
const bossArg = process.argv.find(
  (a) => a.startsWith("boss=sample"));
const dealsArg = process.argv.find(
  (a) => a.startsWith("privatedeals=sample"));
const rolePetArg = process.argv.find(
  (a) => a.startsWith("rolepet=sample"));
const ruleArg = process.argv.find(
  (a) => a.startsWith("rule=sample"));
const fuliArg = process.argv.find(
  (a) => a.startsWith("fuli4366=sample"));
const tradeArg = process.argv.find(
  (a) => a.startsWith("tradeline=sample"));
const fubenArg = process.argv.find(
  (a) => a.startsWith("fuben=sample"));
const copiesArg = process.argv.find(
  (a) => a.startsWith("activitycopies=sample"));
const worshipArg = process.argv.find(
  (a) => a.startsWith("worship=sample"));
const rankArg = process.argv.find(
  (a) => a.startsWith("rank=sample"));
const flyArg = process.argv.find(
  (a) => a.startsWith("flyshoes=sample"));
const vipArg = process.argv.find(
  (a) => a.startsWith("vip=sample"));
const cumulArg = process.argv.find(
  (a) => a.startsWith(
    "cumulativeonline=sample"));
const donationArg = process.argv.find(
  (a) => a.startsWith(
    "donationrank=sample"));
const firstChargeArg = process.argv.find(
  (a) => a.startsWith(
    "firstcharge=sample"));
const secondChargeArg = process.argv.find(
  (a) => a.startsWith(
    "secondcharge=sample"));
const onlineRewardsArg = process.argv.find(
  (a) => a.startsWith(
    "onlinerewards=sample"));
const secretLandArg = process.argv.find(
  (a) => a.startsWith(
    "secretland=sample"));
const autoReviveArg = process.argv.find(
  (a) => a.startsWith(
    "autorevive=sample"));
const mapMaxArg = process.argv.find(
  (a) => a.startsWith("mapmax=sample"));
const mapMiniArg = process.argv.find(
  (a) => a.startsWith("mapmini=sample"));
const callArg = process.argv.find(
  (a) => a.startsWith("call=sample"));
const violentArg = process.argv.find(
  (a) => a.startsWith("violent=sample"));
const bossBoxArg = process.argv.find(
  (a) => a.startsWith("bossbox=sample"));
const washRedArg = process.argv.find(
  (a) => a.startsWith("washredname=sample"));
const shabakArg = process.argv.find(
  (a) => a.startsWith("shabakrewards=sample"));
const npcArg = process.argv.find(
  (a) => a.startsWith("npc=sample"));
const rechargeArg = process.argv.find(
  (a) => a.startsWith("recharge=sample"));
const rechargeGameCatArg = process.argv.find(
  (a) => a.startsWith(
    "rechargegamecat=sample"));
const rechargeRequestArg = process.argv.find(
  (a) => a.startsWith(
    "rechargerequest=sample"));
const recharge4366Arg = process.argv.find(
  (a) => a.startsWith(
    "recharge4366=sample"));
const rechargeQrCodeArg = process.argv.find(
  (a) => a.startsWith(
    "rechargeqrcode=sample"));
const rechargeQqArg = process.argv.find(
  (a) => a.startsWith(
    "rechargeqq=sample"));
const rechargeF1Arg = process.argv.find(
  (a) => a.startsWith(
    "rechargef1=sample"));
const forgeArg = process.argv.find(
  (a) => a.startsWith("forge=sample"));
const forgeRecordArg = process.argv.find(
  (a) => a.startsWith(
    "forgerecord=sample"));
const forgeRecycleArg = process.argv.find(
  (a) => a.startsWith(
    "forgerecycle=sample"));
const forgeRefiningArg = process.argv.find(
  (a) => a.startsWith(
    "forgerefining=sample"));
const forgeUpStarArg = process.argv.find(
  (a) => a.startsWith(
    "forgeupstar=sample"));
const forgeSynthesisArg = process.argv.find(
  (a) => a.startsWith(
    "forgesynthesis=sample"));
const forgeWinArg = process.argv.find(
  (a) => a.startsWith("forgewin=sample"));
const baptismWinArg = process.argv.find(
  (a) => a.startsWith(
    "baptismwin=sample"));
const recycleWinArg = process.argv.find(
  (a) => a.startsWith(
    "recyclewin=sample"));
const tipsSkillDescArg = process.argv.find(
  (a) => a.startsWith(
    "tipsskilldesc=sample"));
const tipsMoneyArg = process.argv.find(
  (a) => a.startsWith(
    "tipsmoney=sample"));
const tipsBuffArg = process.argv.find(
  (a) => a.startsWith(
    "tipsbuff=sample"));
const tipsDropArg = process.argv.find(
  (a) => a.startsWith(
    "tipsdrop=sample"));
const tipsLookRewardsArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipslookrewards=sample"));
const tipsSoldierSoulArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipssoldiersoul=sample"));
const tipsActorArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsactor=sample"));
const tipsBossRefreshArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsbossrefresh=sample"));
const tipsUseItemArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsuseitem=sample"));
const tipsUseItem2Arg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsuseitem2=sample"));
const tipsGoodEquipArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsgoodequip=sample"));
const tipsEquipFashionArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsequipfashion=sample"));
const tipsInsuffResourcesArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsinsuffresources=sample"));
const tipsEquipContrastArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsequipcontrast=sample"));
const tipsStarLevelArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsstarlevel=sample"));
const tipsAttrItemArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsattritem=sample"));
const tipsEquipArg =
  process.argv.find(
  (a) => a.startsWith(
    "tipsequip=sample"));
const getPropsArg =
  process.argv.find(
  (a) => a.startsWith(
    "getprops=sample"));
const gaimItemArg =
  process.argv.find(
  (a) => a.startsWith(
    "gaimitem=sample"));
const giftSelectArg =
  process.argv.find(
  (a) => a.startsWith(
    "giftselect=sample"));
const giftShowArg =
  process.argv.find(
  (a) => a.startsWith(
    "giftshow=sample"));
const commonDialogArg =
  process.argv.find(
  (a) => a.startsWith(
    "commondialog=sample"));
const commonTarBtnArg =
  process.argv.find(
  (a) => a.startsWith(
    "commontarbtn=sample"));
const circleTipsArg =
  process.argv.find(
  (a) => a.startsWith(
    "circletips=sample"));
const commonViewArg =
  process.argv.find(
  (a) => a.startsWith(
    "commonview=sample"));
const versionUpdateArg =
  process.argv.find(
  (a) => a.startsWith(
    "versionupdate=sample"));
const activityCommonArg =
  process.argv.find(
  (a) => a.startsWith(
    "activitycommon=sample"));
const yyFuliArg =
  process.argv.find(
  (a) => a.startsWith(
    "yyfuli=sample"));
const yyWxGiftArg =
  process.argv.find(
  (a) => a.startsWith(
    "yywxgift=sample"));
const yyLobbyArg =
  process.argv.find(
  (a) => a.startsWith(
    "yylobby=sample"));
const yyMemberArg =
  process.argv.find(
  (a) => a.startsWith(
    "yymember=sample"));
const yyChaoWanArg =
  process.argv.find(
  (a) => a.startsWith(
    "yychaowan=sample"));
const qqLobbyArg =
  process.argv.find(
  (a) => a.startsWith(
    "qqlobby=sample"));
const qqVipFuLiArg =
  process.argv.find(
  (a) => a.startsWith(
    "qqvipfuli=sample"));
const fuli360Arg =
  process.argv.find(
  (a) => a.startsWith(
    "fuli360=sample"));
const fuli7gameArg =
  process.argv.find(
  (a) => a.startsWith(
    "fuli7game=sample"));
const fuliSogouArg =
  process.argv.find(
  (a) => a.startsWith(
    "fulisogou=sample"));
const fuliSogouMicroArg =
  process.argv.find(
  (a) => a.startsWith(
    "fulisogoumicro=sample"));
const ku25SuperVipArg =
  process.argv.find(
  (a) => a.startsWith(
    "ku25supervip=sample"));
const vipCodeArg =
  process.argv.find(
  (a) => a.startsWith(
    "vipcode=sample"));
const vipCodeCaseEarly =
  vipCodeArg === "vipcode=sample-empty"
  ? -1
  : Number(vipCodeArg?.slice(
      "vipcode=sample".length)) || 0;
const skinRel = vipCodeArg
  ? (vipCodeCaseEarly === 1
    ? "resource/eui_skins/web/allPlatformFuli/4366FuLi/VIP4366CodeSkin.exml"
    : vipCodeCaseEarly === 2
    ? "resource/eui_skins/web/allPlatformFuli/ludashi/FuliLuDaShiVipCodeSkin.exml"
    : "resource/eui_skins/web/allPlatformFuli/QQFuli/QQVipCodeSkin.exml")
  : ku25SuperVipArg
  ? "resource/eui_skins/web/allPlatformFuli/Ku25/Ku25SuperVipSkin.exml"
  : fuliSogouMicroArg
  ? "resource/eui_skins/web/allPlatformFuli/sogouFuli/FuliSogouMicroWinSkin.exml"
  : fuliSogouArg
  ? "resource/eui_skins/web/allPlatformFuli/sogouFuli/FuliSogouVipWinSkin.exml"
  : fuli7gameArg
  ? "resource/eui_skins/web/allPlatformFuli/7gameFuli/Fuli7GameVipWinSkin.exml"
  : fuli360Arg
  ? "resource/eui_skins/web/allPlatformFuli/360Fuli/Fuli360AttestationWinSkin.exml"
  : qqVipFuLiArg
  ? "resource/eui_skins/web/allPlatformFuli/QQFuli/QQVipFuLiSkin.exml"
  : qqLobbyArg
  ? "resource/eui_skins/web/allPlatformFuli/QQFuli/QQLobbyPrivilegesWinSkin.exml"
  : yyChaoWanArg
  ? "resource/eui_skins/web/allPlatformFuli/YY/YYChaoWan/YYChaoWanWinSkin.exml"
  : yyMemberArg
  ? "resource/eui_skins/web/allPlatformFuli/YY/YYMember/YYMemberWinSkin.exml"
  : yyLobbyArg
  ? "resource/eui_skins/web/allPlatformFuli/YY/YYLobbyPrivileges/YYLobbyPrivilegesWinSkin.exml"
  : yyWxGiftArg
  ? "resource/eui_skins/web/allPlatformFuli/YY/YYWxGift/YYWxGiftWinSkin.exml"
  : yyFuliArg
  ? "resource/eui_skins/web/common/YYPlatformFuLiWinSkin.exml"
  : activityCommonArg
  ? "resource/eui_skins/web/common/ActivityCommonViewSkin.exml"
  : versionUpdateArg
  ? "resource/eui_skins/web/common/VersionUpdateSkin.exml"
  : commonViewArg
  ? "resource/eui_skins/web/common/CommonViewSkin.exml"
  : circleTipsArg
  ? "resource/eui_skins/web/common/CircleTipsWinSkin.exml"
  : commonTarBtnArg
  ? "resource/eui_skins/web/common/CommonTarBtnWinSkin2.exml"
  : commonDialogArg
  ? "resource/eui_skins/web/common/CommonDialogSkin.exml"
  : giftShowArg
  ? "resource/eui_skins/web/common/CommonGiftShowSKin.exml"
  : giftSelectArg
  ? "resource/eui_skins/web/common/CommonGiftSelectWinSKin.exml"
  : gaimItemArg
  ? "resource/eui_skins/web/common/getProps/GaimItemWinSKin.exml"
  : getPropsArg
  ? "resource/eui_skins/web/common/getProps/GetPropsViewSkin.exml"
  : tipsEquipArg
  ? "resource/eui_skins/web/tips/TipsEquipSKin.exml"
  : tipsAttrItemArg
  ? "resource/eui_skins/web/tips/TipsAttrItemSkin.exml"
  : tipsStarLevelArg
  ? "resource/eui_skins/web/tips/TipsStarLevelSkin.exml"
  : tipsEquipContrastArg
  ? "resource/eui_skins/web/tips/TipsEquipContrastSkin.exml"
  : tipsInsuffResourcesArg
  ? "resource/eui_skins/web/tips/TipsInsuffResourcesSkin.exml"
  : tipsEquipFashionArg
  ? "resource/eui_skins/web/tips/TipsEquipFashionSKin.exml"
  : tipsGoodEquipArg
  ? "resource/eui_skins/web/tips/TipsGoodEquipSkin.exml"
  : tipsUseItem2Arg
  ? "resource/eui_skins/web/tips/TipsUseItemViewSkin2.exml"
  : tipsUseItemArg
  ? "resource/eui_skins/web/tips/TipsUseItemViewSkin.exml"
  : tipsBossRefreshArg
  ? "resource/eui_skins/web/tips/TipsBossRefreshSkin.exml"
  : tipsActorArg
  ? "resource/eui_skins/web/tips/TipsActorSkin.exml"
  : tipsSoldierSoulArg
  ? "resource/eui_skins/web/tips/TipsSoldierSoulSkin.exml"
  : tipsLookRewardsArg
  ? "resource/eui_skins/web/tips/TipsLookRewardsSkin.exml"
  : tipsDropArg
  ? "resource/eui_skins/web/tips/TipsDropSkin.exml"
  : tipsBuffArg
  ? "resource/eui_skins/web/tips/TipsBuffSkin.exml"
  : tipsMoneyArg
  ? "resource/eui_skins/web/tips/TipsMoneySKin.exml"
  : tipsSkillDescArg
  ? "resource/eui_skins/web/tips/TipsSkillDescSKin.exml"
  : recycleWinArg
  ? "resource/eui_skins/web/recycle/RecycleWinSkin.exml"
  : baptismWinArg
  ? "resource/eui_skins/web/forge/ForgeWinSkin.exml"
  : forgeWinArg
  ? "resource/eui_skins/web/forge/ForgeWinSkin.exml"
  : forgeSynthesisArg
  ? "resource/eui_skins/web/forge/SynthesisViewSkin.exml"
  : forgeUpStarArg
  ? "resource/eui_skins/web/forge/ForgeUpStarSkin.exml"
  : forgeRefiningArg
  ? "resource/eui_skins/web/forge/ForgeRefiningSkin.exml"
  : forgeRecycleArg
  ? "resource/eui_skins/web/forge/ForgeRecycleViewSkin.exml"
  : forgeRecordArg
  ? "resource/eui_skins/web/forge/ForgeRecordSkin.exml"
  : forgeArg
  ? "resource/eui_skins/web/forge/ForgeViewSkin.exml"
  : rechargeF1Arg
  ? "resource/eui_skins/web/recharge/RechargeF1Skin.exml"
  : rechargeQqArg
  ? "resource/eui_skins/web/recharge/RechargeQQSkin.exml"
  : rechargeQrCodeArg
  ? "resource/eui_skins/web/recharge/RechargeQRCodeSkin.exml"
  : recharge4366Arg
  ? "resource/eui_skins/web/recharge/Recharge4366Skin.exml"
  : rechargeRequestArg
  ? "resource/eui_skins/web/recharge/RechargeRequestSkin.exml"
  : rechargeGameCatArg
  ? "resource/eui_skins/web/recharge/RechargeGameCatSkin.exml"
  : rechargeArg
  ? "resource/eui_skins/web/recharge/RechargeSkin.exml"
  : npcArg
  ? "resource/eui_skins/web/npc/NpcSkin.exml"
  : shabakArg
  ? "resource/eui_skins/web/npc/ShabakRewardsWinSkin.exml"
  : washRedArg
  ? "resource/eui_skins/web/npc/WashRedNameViewSkin.exml"
  : bossBoxArg
  ? "resource/eui_skins/web/useItem/UseBossBoxSkin.exml"
  : violentArg
  ? "resource/eui_skins/web/violentState/ViolentStateWinSkin.exml"
  : callArg
  ? "resource/eui_skins/web/map/CallSkin.exml"
  : mapMiniArg
  ? "resource/eui_skins/web/map/MapMiniSkin.exml"
  : mapMaxArg
  ? "resource/eui_skins/web/map/MapMaxSkin.exml"
  : autoReviveArg
  ? "resource/eui_skins/web/autoRevive/AutoReviveWinSkin.exml"
  : secretLandArg
  ? "resource/eui_skins/web/secretLandTreasure/SecretLandTreasureViewSkin.exml"
  : onlineRewardsArg
  ? "resource/eui_skins/web/onlineRewards/OnlineRewardsViewSkin.exml"
  : secondChargeArg
  ? "resource/eui_skins/web/activitySecondCharge/ActivitySecondChargeViewSkin.exml"
  : firstChargeArg
  ? "resource/eui_skins/web/activityFirstCharge/ActivityFirstChargeViewSkin.exml"
  : donationArg
  ? "resource/eui_skins/web/donationRank/DonationRankWinSkin.exml"
  : cumulArg
  ? "resource/eui_skins/web/cumulativeOnline/CumulativeOnlineViewSkin.exml"
  : vipArg === "vip=sample2"
  ? "resource/eui_skins/web/vip/VipGaimItemWinSKin.exml"
  : vipArg
  ? "resource/eui_skins/web/vip/VipViewSkin.exml"
  : flyArg
  ? "resource/eui_skins/web/flyshoes/FlyShoesSkin.exml"
  : rankArg
  ? "resource/eui_skins/web/rank/RankViewSkin.exml"
  : worshipArg
  ? "resource/eui_skins/web/worship/WorshipWinSkin.exml"
  : copiesArg
  ? "resource/eui_skins/web/activityCopies/ActivityCopiesWinSkin.exml"
  : fubenArg
  ? "resource/eui_skins/web/fuben/FubenSkin.exml"
  : tradeArg
  ? "resource/eui_skins/web/TradeLine/TradeLineWinSkin.exml"
  : fuliArg
  ? "resource/eui_skins/web/allPlatformFuli/4366FuLi/FuLi4366WinSkin.exml"
  : ruleArg
  ? "resource/eui_skins/web/rule/RuleViewSkin.exml"
  : rolePetArg
  ? "resource/eui_skins/web/role/pet/RolePetSkin.exml"
  : dealsArg === "privatedeals=sample1"
  ? "resource/eui_skins/web/privateDeals/IsAgreeTransPanel.exml"
  : dealsArg
  ? "resource/eui_skins/web/privateDeals/PrivateDealsWinSkin.exml"
  : bossArg
  ? "resource/eui_skins/web/boss/BossSkin.exml"
  : chatArg === "chat=sample7"
  ? "resource/eui_skins/web/chat/ChatSkin.exml"
  : chatArg
  ? "resource/eui_skins/web/chat/ChatWinSkin.exml"
  : settingArg
  ? "resource/eui_skins/web/setup/SetUpSkin.exml"
  : taskArg === "task=sample2"
  ? "resource/eui_skins/web/task/TaskInfoWinSkin2.exml"
  : taskArg
  ? "resource/eui_skins/web/task/MainTaskWinSkin.exml"
  : soulArg
  ? "resource/eui_skins/web/soldierSoul/SoldierSoulWinSkin.exml"
  : ghostArg
  ? "resource/eui_skins/web/ghost/GhostSkin.exml"
  : skillArg
  ? "resource/eui_skins/web/role/skill/SkillSkin.exml"
  : meridianArg
  ? "resource/eui_skins/web/role/meridians/MeridiansViewSkin.exml"
  : circleArg
  ? "resource/eui_skins/web/role/circle/CircleSkin.exml"
  : blessArg
  ? "resource/eui_skins/web/role/treasure/BlessSkin.exml"
  : fashionArg
  ? "resource/eui_skins/web/role/fashion/FashionSkin.exml"
  : strengthenArg
  ? "resource/eui_skins/web/role/strengthen/StrengthenSkin.exml"
  : titleArg
  ? (titleArg === "title=sample2"
    ? "resource/eui_skins/web/role/title/TitleViewSkin2.exml"
    : "resource/eui_skins/web/role/title/TitleViewSkin.exml")
  : roleArg
  ? "resource/eui_skins/web/role/RoleViewSkin.exml"
  : shopArg
  ? "resource/eui_skins/web/shop/ShopViewSkin.exml"
  : warehouseArg
  ? "resource/eui_skins/web/Warehouse/WarehouseWinSkin.exml"
  : bagArg
  ? "resource/eui_skins/web/bag/BagViewSkin.exml"
  : guildArg
  ? "resource/eui_skins/web/guild/GuildInfoViewSkin.exml"
  : teamArg
  ? "resource/eui_skins/web/team/TeamViewSkin.exml"
  : friendArg
  ? "resource/eui_skins/web/friend/FriendViewSkin.exml"
  : process.argv[3] === "mail=sample"
  ? "resource/eui_skins/web/mail/MailSkin.exml"
  : process.argv[3] === "achieve=sample"
  ? "resource/eui_skins/web/achievement/AchievementViewSkin.exml"
  : process.argv[3] === "detail=sample"
  ? "resource/eui_skins/web/achievement/AchievementDetailedViewSkin.exml"
  : (process.argv[3]?.startsWith("items=")
    || process.argv[3] === "buffs=sample")
    ? "resource/eui_skins/web/main/MainBottomSkin.exml"
    : process.argv[3]
      ?? "resource/eui_skins/web/main/MainBottomSkin.exml";
const itemsArg = process.argv.find((a) => a.startsWith("items="));
const itemsPerList = itemsArg ? Number(itemsArg.slice(6)) : null;
// buffs=sample: 真实 BuffConf 样本喂 buffList/buffList1/
// attackList (每 iconshow 取样 + 244 savior; attack 两项为
// 合成攻击者, 只验赋值路径), 与 items= 互斥优先
const buffSample = process.argv.includes("buffs=sample");
// achieve=sample: 真实 AchievePageConfig/AchieveConfig/
// MedalConfig + 合成成就条目 (页1 前 6 行 id, 状态
// 1/0/2 轮换) + 合成红点 [1,3] + 合成勋章 1 级与
// 玩家值/属性串 (属性文案规则未核, 合成串只验展开
// 与赋值路径), 与 items=/buffs= 互斥优先
const achieveSample = process.argv.includes("achieve=sample");
// detail=sample: 真实 AchieveConfig 全表 award 拼名核对 +
// award 项数最多的一行喂 AchievementDetailedViewSkin
const detailSample = process.argv.includes("detail=sample");
// mail=sample: 真实 StdItems/NumericalIcon 行 + 合成邮件
// 条目 (未读带附件/已读无附件/已领带附件/未读无附件/
// 已读带附件/已领无附件轮换, 选中最新一封), 与
// items=/buffs=/achieve=/detail= 互斥优先
const mailSample = process.argv.includes("mail=sample");
// friend=sample[0-5|-empty]: 合成六列表条目 (在线/离线/
// 转生/关注颜色/申请/仇人两 killType+缺场景行) + 真实
// Scenes 行喂 FriendViewSkin, 后缀选页签 (缺省 0 好友),
// -empty 空 Store 验空列表提示; 与其余样本互斥优先
const friendSample = !!friendArg;
const friendTab = friendArg === "friend=sample-empty" ? 0
  : Number(friendArg?.slice("friend=sample".length)) || 0;
// team=sample[0-3|-empty]: 合成四列表条目 (队长/在线/
// 离线/缺场景行/附近队伍/在线好友去重) + 真实 Scenes
// 行喂 TeamViewSkin, 后缀选页签 (缺省 0 我的队伍),
// -empty 空 Store 验空队伍提示; 与其余样本互斥优先
const teamSample = !!teamArg;
const teamTab = teamArg === "team=sample-empty" ? 0
  : Number(teamArg?.slice("team=sample".length)) || 0;
// guild=sample[0-5|-empty]: 合成行会信息/成员/申请/
// 行会列表/建筑/日志 (含宣战/自己行会/排名图标/
// 未知日志类型) + 真实 GuildBuildConfig/
// GuildLogConfig/GuildConfig 喂 GuildInfoViewSkin,
// 后缀选页签 (缺省 0 行会信息), -empty 空 Store
// 验占位保留; 商店商品项未核不赋值; 与其余样本互斥优先
const guildSample = !!guildArg;
const guildTab = guildArg === "guild=sample-empty" ? 0
  : Number(guildArg?.slice("guild=sample".length)) || 0;
// bag=sample[0-2|-empty]: 合成三页签条目 (forcetips/
// UseLimit/极品星/开服锁/缺配置行) + 真实 StdItems 行
// 喂 BagViewSkin, 后缀选页签 (缺省 1 装备, 旧 open
// 缺省), -empty 空 Store 验无格/货币 0; 红点条件
// isRedDot 未核, 样本以合成 redDotFor=命中验橙点
// 路径并在输出注明; 与其余样本互斥优先
const bagSample = !!bagArg;
const bagTab = bagArg === "bag=sample-empty" ? 1
  : bagArg === "bag=sample" ? 1
  : Number(bagArg?.slice("bag=sample".length)) || 0;
// warehouse=sample[0-4|-empty]: 合成仓库条目 (极品星/
// 堆叠/缺配置行) + 真实 StdItems/WarehouseConfig 行
// 喂 WarehouseWinSkin, 后缀选页签 (缺省 0, 旧 open
// 复位), -empty 已加载空仓验 42 空格锁格; 样本
// vipLv=1 (真实表可用格 4) 验 filled 恒不显锁与
// 空格锁, itemRed 恒 0 不合成; 与其余样本互斥优先
const warehouseSample = !!warehouseArg;
const warehouseTab = warehouseArg === "warehouse=sample-empty"
  ? 0
  : Number(warehouseArg?.slice("warehouse=sample".length)) || 0;
// shop=sample[0-6|-empty]: 真实 ShopConfig type1
// 当前页签前 6 行 + 合成缺行 shopId999 (热卖
// 101/75/0/8/102/30 与限购轮换) + 合成货币喂
// ShopViewSkin, 后缀选页签下标 (缺省 0 功能,
// 5=打宝套装名), -empty 已加载空列表+无货币
// 验空态/货币 0; 与其余样本互斥优先
const shopSample = !!shopArg;
const shopTab = shopArg === "shop=sample-empty" ? 0
  : Number(shopArg?.slice("shop=sample".length)) || 0;
// role=sample[-empty]: 合成自己属性 (80 级 2 转
// 战士/官阶 1/货币/经验) + 合成已穿装备 (真实
// StdItems 行按 type 取武器/衣服/头盔/项链/盾牌
// + 缺行 999999 + 跳过位 10 宝玉) + 真实
// SystemOpen/SystemOpenMain/HumanAttrConfig 喂
// RoleViewSkin (容器+EquipView+AttrView 合成),
// -empty 无 self/无装备验身份缺失态; 与其余
// 样本互斥优先
const roleSample = !!roleArg;
// title=sample[-empty|2]: 合成称号条目 (真实
// TitleConfig 行: 永久非特效/限时特效佩戴展开
// /另一行 + 缺行 id 截断后续) 喂 TitleViewSkin,
// sample2 个性轨真实 CustomisedTitleConfig
// 前三行喂 TitleViewSkin2, -empty 已加载空
// 列表验暂无称号; 与其余样本互斥优先
const titleSample = !!titleArg;
// strengthen=sample[-empty]: 合成八部位等级
// (最低 pos3, 前槽 pos2 当前行/pos3 下一级
// 行真实 EquipStrengthenConfig + 真实
// AttrLookupConfig[1]) + 合成余额喂
// StrengthenSkin, -empty 无 dic 验皮肤默认态;
// 与其余样本互斥优先
const strengthenSample = !!strengthenArg;
// fashion=sample[0-2|-empty]: 合成已拥有
// (type1 首行 lv1 未佩戴/次行 lv2 佩戴选中,
// 下一级消耗+当前/下一级属性真实
// Fashionattribute/Fashionupgrade 表) +
// 合成余额喂 FashionSkin, 后缀选页签
// (1=衣服激活态/2=套装说明), -empty 空
// Store 验激活态; 与其余样本互斥优先
const fashionSample = !!fashionArg;
const fashionTab = fashionArg === "fashion=sample-empty"
  ? 0
  : Number(fashionArg?.slice("fashion=sample".length)) || 0;
// bless=sample[0-2|-empty]: 合成祝福值/油数/
// 转生 + 真实 BlessConfig/BlesseConstConfig
// 喂 BlessSkin (0=2星进度33/1=11星月亮档/
// 2=满星, -empty 值未喂验皮肤默认);
// 与其余样本互斥优先
const blessSample = !!blessArg;
const blessCase = blessArg === "bless=sample-empty"
  ? -1
  : Number(blessArg?.slice("bless=sample".length)) || 0;
// circle=sample[0-2|-empty]: 合成转生/等级/
// 开服/余额 + 真实 CircleLevel 喂 CircleSkin
// (0=0转条件全满足红点显/1=5转条件不满足/
// 2=18转满转, -empty 转生未喂验皮肤默认);
// 与其余样本互斥优先
const circleSample = !!circleArg;
const circleCase = circleArg === "circle=sample-empty"
  ? -1
  : Number(circleArg?.slice("circle=sample".length)) || 0;
// meridian=sample[0-2|-empty]: 合成经脉等级/
// 转生/开服/余额 + 真实 MeridiansConfig/
// MeridiansSetConfig 喂 MeridiansViewSkin
// (0=9级突破条件全满足红点显/1=0级条件
// 不满足内功未开/2=100级满级, -empty 经脉
// 未喂验皮肤默认); 与其余样本互斥优先
const meridianSample = !!meridianArg;
const meridianCase = meridianArg === "meridian=sample-empty"
  ? -1
  : Number(meridianArg?.slice("meridian=sample".length)) || 0;
// skill=sample[0-2|-empty]: 合成职业/已学/
// 属性/余额 + 真实 SkillConf/SkillsLevelConf
// 喂 SkillSkin (0=战士职业页已学2/3/6级混合
// 红点/未学/满级/经脉开放行, 1=通用页,
// 2=低等级条件不足, -empty 职业
// 未喂验皮肤默认); 与其余样本互斥优先
const skillSample = !!skillArg;
const skillCase = skillArg === "skill=sample-empty"
  ? -1
  : Number(skillArg?.slice("skill=sample".length)) || 0;
// ghost=sample[0-3|-empty]: 合成神魔等级/
// 祝福/转生/余额 + 真实 demons 四表喂
// GhostSkin (后缀选页签 0神魔之体/1共鸣/
// 2说明/3保险, 合成 pos1 Lv3满保险/
// pos2 Lv5祝福5000/pos5 Lv10, pos3/4
// 未激活红点, -empty 配置未喂验皮肤
// 默认+静态文案); 与其余样本互斥优先
const ghostSample = !!ghostArg;
const ghostCase = ghostArg === "ghost=sample-empty"
  ? -1
  : Number(ghostArg?.slice("ghost=sample".length)) || 0;
// soldiersoul=sample[0-3|-empty]: 合成兵魂
// 阶/星/级/洗炼串/余额/转生 + 真实 soul
// 七表喂 SoldierSoulWinSkin+子视图皮肤
// (后缀选页签 0升阶 pos4 buff列/1升级
// pos4/2升星 pos1/3洗炼 pos1 待替换,
// -empty 配置未喂验皮肤默认+标题);
// 与其余样本互斥优先
const soulSample = !!soulArg;
const soulCase = soulArg === "soldiersoul=sample-empty"
  ? -1
  : Number(soulArg?.slice(
      "soldiersoul=sample".length)) || 0;
let sampleData = null;
let achieveData = null;
let detailData = null;
let detailAudit = null;
let mailData = null;
let friendData = null;
let teamData = null;
let guildData = null;
let bagData = null;
let warehouseData = null;
let shopData = null;
let roleData = null;
let titleData = null;
let strengthenData = null;
let fashionData = null;
let blessData = null;
let circleData = null;
let meridianData = null;
let skillData = null;
let ghostData = null;
let soulData = null;
// task=sample[0-2|-empty]: 合成任务条目
// (真实 TaskDisplayConfig 行 1/101 tips、
// 3/303 进度、4/402 等级经验、10/1001
// 传送、13/1302 needitems、501/50102
// 支线完成) + 合成队伍 2 人 + 真实
// ActivityPromptConfig (type4 开放条件
// level<=90) 喂 MainTaskWinSkin (后缀
// 0任务页/1队伍页/2接任务窗
// TaskInfoWinSkin2), -empty 配置未喂
// 验皮肤默认+队伍空态; 与其余样本互斥优先
const taskSample = !!taskArg;
const taskCase = taskArg === "task=sample-empty"
  ? -1
  : Number(taskArg?.slice("task=sample".length)) || 0;
let taskData = null;
// setting=sample[0-6|-empty]: 合成 17/3 全量
// 设置帧 (基础/系统/药品/保护/挂机/回收/
// 物品位图) + 真实 Basics/System/ItemSetting/
// Recycling/ItemType/SkillConf 表喂 SetUpSkin
// + 子页皮肤 (后缀选页签 0基础/1系统/2物品/
// 3药品/4保护/5挂机/6回收, 职业道士已学
// 神圣战甲28/噬血术33, 开服10天, vipLv1,
// 特权态1), -empty 配置未喂验皮肤默认;
// 与其余样本互斥优先
const settingSample = !!settingArg;
const settingCase = settingArg === "setting=sample-empty"
  ? -1
  : Number(settingArg?.slice("setting=sample".length)) || 0;
let settingData = null;
// chat=sample[0-7|-empty]: 合成十条消息
// (世界/附近/行会/队伍/私聊来回/系统提示/
// 个人/表情/系统6空白行) 喂 ChatWinSkin
// (后缀 0-6 选页签全部/世界/行会/组队/
// 私聊/个人/系统, 7=ChatSkin 主界面综合
// 流), -empty 无 store 验皮肤默认+空列表;
// 与其余样本互斥优先
const chatSample = !!chatArg;
const chatCase = chatArg === "chat=sample-empty"
  ? -1
  : Number(chatArg?.slice("chat=sample".length)) || 0;
let chatData = null;
// boss=sample[0-5|-empty]: 真实 BossConfig
// 全 51 行合成 bossList 条目 (refreshTime
// 按 serial 错开小时/已刷新轮换,
// deliveryTime 轮换 3/0/-1, hpMaxCount
// 10000/hpCurrent 按 serial 错开) 喂
// BossSkin (后缀选页签下标 0神装magic
// 子窗/1经典/2重装/3领主/4禁地/5个人
// personal 子窗, 等级80 转生3 mold6
// 页签被 pidlevel999 门掉; case5 合成
// 等级999 过门槛覆盖 personal 赋值路径,
// 真实配置该页签恒不出, 开服10天),
// -empty 无 store 验皮肤默认+空态;
// 与其余样本互斥优先
const bossSample = !!bossArg;
const bossCase = bossArg === "boss=sample-empty"
  ? -1
  : Number(bossArg?.slice("boss=sample".length)) || 0;
let bossData = null;
// privatedeals=sample[0-2|-empty]: 真实
// StdItems/NumericalIcon/taxconfig 行 +
// 合成交易条目喂 PrivateDealsWinSkin
// (0=交易中双方锁定/极品星/缺行格/
// 货币分档, 1=IsAgreeTransPanel 同意窗
// 首条邀请, 2=未交易发起等待态+残留
// 格不呈现), -empty 无 store 验皮肤
// 默认+选择文案; 与其余样本互斥优先
const dealsSample = !!dealsArg;
const dealsCase = dealsArg
    === "privatedeals=sample-empty" ? -1
  : Number(dealsArg?.slice(
      "privatedeals=sample".length)) || 0;
let dealsData = null;
// rolepet=sample[0-3|-empty]: 真实
// lootPetConfig 代表行 + 合成 pei 条目
// 喂 RolePetSkin (0=选中首宠激活+展示中
// 不展示, 1=选中次宠未激活, 2=选中三宠
// 已过期, 3=他人版 otherPeiInfo 按 id
// 激活按钮恒隐), -empty 空配置验皮肤
// 默认+计数; 与其余样本互斥优先
const rolePetSample = !!rolePetArg;
const rolePetCase = rolePetArg
    === "rolepet=sample-empty" ? -1
  : Number(rolePetArg?.slice(
      "rolepet=sample".length)) || 0;
let rolePetData = null;
// rule=sample[0-2|-empty]: 真实
// RuleConf 喂 RuleViewSkin (0=id1
// 富文本行, 1=desc 直给合成文案,
// 2=id999 缺行不赋值), -empty 无参
// 打开验皮肤默认+计数; 与其余样本
// 互斥优先
const ruleSample = !!ruleArg;
const ruleCase = ruleArg === "rule=sample-empty"
  ? -1
  : Number(ruleArg?.slice("rule=sample".length)) || 0;
let ruleData = null;
// fuli4366=sample[0-2|-empty]: 真实
// Platform4366Config/Login4366Config
// (真实两表为空对象) + 合成 gift4366
// 喂 FuLi4366WinSkin (0=全未领五页签
// 微信组, 1=合成配置行验物品/登录项
// 展开+登录组 (真实表空, 合成行
// 标注), 2=手机/认证已领+登录满
// 只剩微信/加群两页签选加群组),
// -empty 无 gift 验皮肤默认+计数;
// 与其余样本互斥优先
const fuliSample = !!fuliArg;
const fuliCase = fuliArg === "fuli4366=sample-empty"
  ? -1
  : Number(fuliArg?.slice("fuli4366=sample".length)) || 0;
let fuliData = null;
// tradeline=sample[0-3|-empty]: 真实
// TradeLineConfig/taxconfig/editionConf
// + 合成 TradeLineStore (物品 id 取
// 真实 StdItems trade 行) 喂
// TradeLineWinSkin+子视图 (0=购买/
// 1=出售带拖入物品/2=在售/3=领取),
// -empty 无 store 验皮肤默认+计数;
// 与其余样本互斥优先
const tradeSample = !!tradeArg;
const tradeCase = tradeArg
    === "tradeline=sample-empty"
  ? -1
  : Number(tradeArg?.slice(
      "tradeline=sample".length)) || 0;
let tradeData = null;
// fuben=sample[0-4|-empty]: 真实
// 活动配置 (id4/type3 排行、
// id1/type1 副本、id38/type26
// 逃脱、id24/type19 跨服 Boss、
// id26/type21 沙巴克) + 合成
// FubenStore/ActivityStore 状态
// 喂 FubenSkin, -empty 无状态
// 验皮肤默认+计数; 与其余样本
// 互斥优先
const fubenSample = !!fubenArg;
const fubenCase = fubenArg
    === "fuben=sample-empty"
  ? -1
  : Number(fubenArg?.slice(
      "fuben=sample".length)) || 0;
let fubenData = null;
// activitycopies=sample[0-2|-empty]:
// 真实 ActivityAscriptionConf 10 行 +
// 详情/通知表 + 合成 ActivityStore
// 状态喂 ActivityCopiesWinSkin
// (0=80级开服10天膜拜/地下夺宝
// 进行中红点选地下夺宝奖励28格,
// 1=10级 openActID11 世界boss
// 锁定, 2=开服0天 closelimit 行
// 35 保留 openActID35 选中),
// -empty 无状态验皮肤默认+计数;
// 与其余样本互斥优先
const copiesSample = !!copiesArg;
const copiesCase = copiesArg
    === "activitycopies=sample-empty"
  ? -1
  : Number(copiesArg?.slice(
      "activitycopies=sample".length)) || 0;
let copiesData = null;
// worship=sample[0-2|-empty]: 真实
// WorshipMainConfig 6 行 + 合成膜拜榜
// (26/65 type4) + 活动 times 喂
// WorshipWinSkin (0=六项全显榜 3 行
// times2, 1=单职业 gameMode1 战士
// 两项移位, 2=无榜无 times 皮肤
// 默认名/空次数), -empty 无状态;
// 与其余样本互斥优先
const worshipSample = !!worshipArg;
const worshipCase = worshipArg
    === "worship=sample-empty"
  ? -1
  : Number(worshipArg?.slice(
      "worship=sample".length)) || 0;
let worshipData = null;
// rank=sample[0-2|-empty]: 真实
// RankConfig/ranktitleconfig/
// MonthCardConfig + 合成 0/71 榜单
// 喂 RankViewSkin (0=战神榜 btn1
// 12 行分页 myRank3, 1=单职业
// 物攻榜 btn2 type5, 2=玛法英雄榜
// type0 VIP 位图), -empty 无状态;
// 与其余样本互斥优先
const rankSample = !!rankArg;
const rankCase = rankArg
    === "rank=sample-empty"
  ? -1
  : Number(rankArg?.slice(
      "rank=sample".length)) || 0;
let rankData = null;
// flyshoes=sample[0-2|-empty]: 真实
// FlyTable/FlyLevel 喂 FlyShoesSkin
// (0=主城传送 10 级目的地两行一锁,
// 1=沙城传送 id6 下标错位 80 级
// 2 转, 2=天空之城 16 目的地
// 1 级多过滤), -empty 无状态;
// 与其余样本互斥优先
const flySample = !!flyArg;
const flyCase = flyArg
    === "flyshoes=sample-empty"
  ? -1
  : Number(flyArg?.slice(
      "flyshoes=sample".length)) || 0;
let flyData = null;
// vip=sample[0-2|-empty]: 真实
// MonthCardConfig/privilegeLevel-
// Config 喂 VipViewSkin (0=0 档
// 白卡福利页特权令已有1/2,
// 1=特权详情 23 行, 2=获取道具
// 子窗 VipGaimItemWinSKin 还差1),
// -empty 无状态; 与其余样本互斥
const vipSample = !!vipArg;
const vipCase = vipArg
    === "vip=sample-empty"
  ? -1
  : Number(vipArg?.slice(
      "vip=sample".length)) || 0;
let vipData = null;
// cumulativeonline=sample[0-2|-empty]:
// 真实 OnlineTimeRewardConfig 喂
// CumulativeOnlineViewSkin
// (0=1900秒day1已领首档/二档可领,
// 1=7300秒day2次日可领,
// 2=12000秒全领), -empty 无状态;
// 与其余样本互斥
const cumulSample = !!cumulArg;
const cumulCase = cumulArg
    === "cumulativeonline=sample-empty"
  ? -1
  : Number(cumulArg?.slice(
      "cumulativeonline=sample".length)) || 0;
let cumulData = null;
// donationrank=sample[0-2|-empty]:
// 真实 Activity16Config 喂
// DonationRankWinSkin
// (0=说明页签六行奖励,
// 1=排行页签三行我第2,
// 2=空榜六占位+捐献窗开200),
// -empty 无状态; 与其余样本互斥
const donationSample = !!donationArg;
const donationCase = donationArg
    === "donationrank=sample-empty"
  ? -1
  : Number(donationArg?.slice(
      "donationrank=sample".length)) || 0;
let donationData = null;
// firstcharge=sample[0-2|-empty]:
// 真实 Activity10003Config 喂
// ActivityFirstChargeViewSkin
// (0=红点第二天可领 job1,
// 1=三天已领第一天, 2=sum0 未达
// 充值钮), -empty 无状态;
// 与其余样本互斥
const firstChargeSample = !!firstChargeArg;
const firstChargeCase = firstChargeArg
    === "firstcharge=sample-empty"
  ? -1
  : Number(firstChargeArg?.slice(
      "firstcharge=sample".length)) || 0;
let firstChargeData = null;
// secondcharge=sample[0-2|-empty]:
// 真实 Activity10021Config 喂
// ActivitySecondChargeViewSkin
// (0=sum2 可领 job1, 1=sum2 已领,
// 2=sum1 未达写死门槛2 充值钮),
// -empty 无状态; 与其余样本互斥
const secondChargeSample = !!secondChargeArg;
const secondChargeCase = secondChargeArg
    === "secondcharge=sample-empty"
  ? -1
  : Number(secondChargeArg?.slice(
      "secondcharge=sample".length)) || 0;
let secondChargeData = null;
// onlinerewards=sample[0-2|-empty]:
// 真实 Activity10038Config[10408]
// 喂 OnlineRewardsViewSkin
// (0=index1 在线900 未达,
// 1=index1 在线1800 可领,
// 2=index7 已领完), -empty
// 无状态; 与其余样本互斥
const onlineRewardsSample = !!onlineRewardsArg;
const onlineRewardsCase =
  onlineRewardsArg
    === "onlinerewards=sample-empty"
  ? -1
  : Number(onlineRewardsArg?.slice(
      "onlinerewards=sample".length)) || 0;
let onlineRewardsData = null;
// secretland=sample[0-2|-empty]:
// 真实 Activity28Config[43] 喂
// SecretLandTreasureViewSkin
// (0=分数3/2/1 副本25 剩余125秒
// 倒计时, 1=分数0 fubenID0 门槛
// 不过残留, 2=定时器到期清字
// 隐组), -empty 无状态 (分数
// 初值0 仍赋值); 与其余互斥
const secretLandSample = !!secretLandArg;
const secretLandCase =
  secretLandArg
    === "secretland=sample-empty"
  ? -1
  : Number(secretLandArg?.slice(
      "secretland=sample".length)) || 0;
let secretLandData = null;
// autorevive=sample[0-2|-empty]:
// 真实 ReliveConfig 喂
// AutoReviveWinSkin (0=id4 消耗
// 原地复活图标单字符, 1=id1
// 回城+回城变强特权等值不
// 加速, 2=id2 特权加速无
// 按钮), -empty 无 info 首次
// 开窗 cd 显 9; 与其余互斥
const autoReviveSample = !!autoReviveArg;
const autoReviveCase =
  autoReviveArg
    === "autorevive=sample-empty"
  ? -1
  : Number(autoReviveArg?.slice(
      "autorevive=sample".length)) || 0;
let autoReviveData = null;
// mapmax=sample[0-2|-empty]: 真实
// SkillsLevelConf 55/58 + Monster
// 喂 MapMaxSkin (0=图到全量点/
// 传送/路线, 1=队伍召集 tips,
// 2=图未到 NaN 点), -empty 空态;
// 与其余互斥
const mapMaxSample = !!mapMaxArg;
const mapMaxCase =
  mapMaxArg === "mapmax=sample-empty"
  ? -1
  : Number(mapMaxArg?.slice(
      "mapmax=sample".length)) || 0;
let mapMaxData = null;
// mapmini=sample[0-2|-empty]: 真实
// Monster 喂 MapMiniSkin (0=图到
// 全量点/传送/路线, 1=非 mini
// 150x150, 2=加载中 nScale=0
// 除零), -empty 空态; 与其余互斥
const mapMiniSample = !!mapMiniArg;
const mapMiniCase =
  mapMiniArg === "mapmini=sample-empty"
  ? -1
  : Number(mapMiniArg?.slice(
      "mapmini=sample".length)) || 0;
let mapMiniData = null;
// call=sample[0-2|-empty]: 真实
// Scenes 喂 CallSkin (0=队伍召集/
// 1=行会召集/2=Scenes 缺行抛错),
// -empty 无 obj 立即关窗; 互斥
const callSample = !!callArg;
const callCase =
  callArg === "call=sample-empty"
  ? -1
  : Number(callArg?.slice(
      "call=sample".length)) || 0;
let callData = null;
// violent=sample[0-2|-empty]: 真实
// RageconstConfig 喂
// ViolentStateWinSkin (0=页签0
// 未开启余额200绿卡达标/1=页签1
// 已开启/2=余额100不足 VIP 未达,
// 余额/状态/位图为合成样本),
// -empty 无 payer 空态; 互斥
const violentSample = !!violentArg;
const violentCase =
  violentArg === "violent=sample-empty"
  ? -1
  : Number(violentArg?.slice(
      "violent=sample".length)) || 0;
let violentData = null;
// bossbox=sample[0-2|-empty]: 真实
// StdItems 三宝箱行喂
// UseBossBoxSkin (0=三格都有钥匙3
// 自动选归属/1=钥匙0手选参与格/
// 2=全零不选, 数量/钥匙合成),
// -empty 无 payer 无背包数空态
const bossBoxSample = !!bossBoxArg;
const bossBoxCase =
  bossBoxArg === "bossbox=sample-empty"
  ? -1
  : Number(bossBoxArg?.slice(
      "bossbox=sample".length)) || 0;
let bossBoxData = null;
// washredname=sample[0-2|-empty]:
// 真实 NpcFunctions[15] 两档 +
// NumericalIcon 喂 WashRedName-
// ViewSkin (0=今日次数1/2+无限/
// 1=26/78 未下发 undefined 拼文案/
// 2=缺 NPC 行抛错截断, 计数合成),
// -empty 未 open 空态
const washRedSample = !!washRedArg;
const washRedCase =
  washRedArg === "washredname=sample-empty"
  ? -1
  : Number(washRedArg?.slice(
      "washredname=sample".length)) || 0;
let washRedData = null;
// shabakrewards=sample[0-2|-empty]:
// 真实 NoticeConfig[4] 三件奖励
// 喂 ShabakRewardsWinSkin (0=两名
// 样本/1=空串显暂无/2=缺 Notice
// 行列表残留空, 两串合成),
// -empty 未 open 空态
const shabakSample = !!shabakArg;
const shabakCase =
  shabakArg === "shabakrewards=sample-empty"
  ? -1
  : Number(shabakArg?.slice(
      "shabakrewards=sample".length)) || 0;
let shabakData = null;
// npc=sample[0-2|-empty]: 真实
// Npc 行喂 NpcSkin (0=101 安家布衣
// 商店+传送/1=185 空名+查看掉落/
// 2=227 寻宝秘境传送态三项),
// -empty 未 open 空态
const npcSample = !!npcArg;
const npcCase =
  npcArg === "npc=sample-empty"
  ? -1
  : Number(npcArg?.slice(
      "npc=sample".length)) || 0;
let npcData = null;
// recharge=sample[0-2|-empty]: 真实
// ProdItemMapConf 组喂 RechargeSkin
// (0=pf10001 八档/1=pf10007 十档
// 溢出抛错/2=pf99999 缺组残留),
// -empty 未 open 空态
const rechargeSample = !!rechargeArg;
const rechargeCase =
  rechargeArg === "recharge=sample-empty"
  ? -1
  : Number(rechargeArg?.slice(
      "recharge=sample".length)) || 0;
let rechargeData = null;
// rechargegamecat=sample[0-2|-empty]:
// 真实 ProdItemMapConf 组喂
// RechargeGameCatSkin (0=pf10001
// 八档/1=pf10025 十档返利隐藏/
// 2=pf99999 缺组清空), -empty 空态
const rechargeGameCatSample =
  !!rechargeGameCatArg;
const rechargeGameCatCase =
  rechargeGameCatArg
    === "rechargegamecat=sample-empty"
  ? -1
  : Number(rechargeGameCatArg?.slice(
      "rechargegamecat=sample".length)) || 0;
let rechargeGameCatData = null;
// rechargerequest=sample[0-2|-empty]:
// 文案在 main.min.js 语言表不需
// config (0=initUI 赋值/1=close
// 残留/2=重开残留), -empty 未 init
const rechargeRequestSample =
  !!rechargeRequestArg;
const rechargeRequestCase =
  rechargeRequestArg
    === "rechargerequest=sample-empty"
  ? -1
  : Number(rechargeRequestArg?.slice(
      "rechargerequest=sample".length)) || 0;
let rechargeRequestData = null;
// recharge4366=sample[0-2|-empty]:
// 二维码外部请求不复刻 (0=open
// pending/1=loaded/2=close 残留),
// -empty 未 open 空态
const recharge4366Sample =
  !!recharge4366Arg;
const recharge4366Case =
  recharge4366Arg
    === "recharge4366=sample-empty"
  ? -1
  : Number(recharge4366Arg?.slice(
      "recharge4366=sample".length)) || 0;
let recharge4366Data = null;
// rechargeqrcode=sample[0-2|-empty]:
// sougou 渠道样本 (0=open pending/
// 1=loaded/2=close 残留), -empty
// 未 open 空态; 外部请求不复刻
const rechargeQrCodeSample =
  !!rechargeQrCodeArg;
const rechargeQrCodeCase =
  rechargeQrCodeArg
    === "rechargeqrcode=sample-empty"
  ? -1
  : Number(rechargeQrCodeArg?.slice(
      "rechargeqrcode=sample".length)) || 0;
let rechargeQrCodeData = null;
// rechargeqq=sample[0-2|-empty]:
// 真实 config 组样本 (0=pf10006 QQ
// 八档/1=pf10007 十档溢出/2=
// pf99999 缺组残留), -empty 未
// open 空态; qqPay/openBlue 不复刻
const rechargeQqSample = !!rechargeQqArg;
const rechargeQqCase = rechargeQqArg
    === "rechargeqq=sample-empty"
  ? -1
  : Number(rechargeQqArg?.slice(
      "rechargeqq=sample".length)) || 0;
let rechargeQqData = null;
// rechargef1=sample[0-2|-empty]:
// 真实 config 组样本 (0=pf10007 F1
// 十档/1=pf10008 Comi 同皮肤十档/
// 2=pf99999 缺组残留), -empty 未
// open 空态; 9/10 死按钮照录,
// 签名请求/支付回调不复刻
const rechargeF1Sample = !!rechargeF1Arg;
const rechargeF1Case = rechargeF1Arg
    === "rechargef1=sample-empty"
  ? -1
  : Number(rechargeF1Arg?.slice(
      "rechargef1=sample".length)) || 0;
let rechargeF1Data = null;
// forge=sample[0-2|-empty]: 真实
// config 样本 (0=概率档1 展示19件/
// 1=概率档3 展示25件+十件奖励/
// 2=概率档99 缺行+单件奖励),
// -empty 未 open 空态; 材料拥有量
// 合成 25, 六钮只透出意图
const forgeSample = !!forgeArg;
const forgeCase = forgeArg
    === "forge=sample-empty"
  ? -1
  : Number(forgeArg?.slice(
      "forge=sample".length)) || 0;
let forgeData = null;
// forgerecord=sample[0-2|-empty]:
// 真实 config 样本 (0=3条/
// 1=12条滚动/2=空历史 prev
// 残留2条), -empty 未 open
// 空态; 条目名取 ForgeConfig[1]
// .showRewards 真实 StdItems 名
const forgeRecordSample =
  !!forgeRecordArg;
const forgeRecordCase = forgeRecordArg
    === "forgerecord=sample-empty"
  ? -1
  : Number(forgeRecordArg?.slice(
      "forgerecord=sample".length)) || 0;
let forgeRecordData = null;
// forgerecycle=sample[0-2|-empty]:
// 真实 config 样本 (0=全行
// vip1 含 cd/任意回收/cd0
// 过滤/1=openDay1 行 vip0/
// 2=缺行999+recover 关遮罩),
// -empty 未 open 空态
const forgeRecycleSample =
  !!forgeRecycleArg;
const forgeRecycleCase = forgeRecycleArg
    === "forgerecycle=sample-empty"
  ? -1
  : Number(forgeRecycleArg?.slice(
      "forgerecycle=sample".length)) || 0;
let forgeRecycleData = null;
// forgerefining=sample[0-2|-empty]:
// 真实 config 样本 (0=身上装备
// 含 suit/待替换/付费全行
// openDay85/勾选838, 1=背包
// 页签+19/4 已替换+openDay1
// 付费4行, 2=19/4 失败),
// -empty 未 open 空态
const forgeRefiningSample =
  !!forgeRefiningArg;
const forgeRefiningCase = forgeRefiningArg
    === "forgerefining=sample-empty"
  ? -1
  : Number(forgeRefiningArg?.slice(
      "forgerefining=sample".length)) || 0;
let forgeRefiningData = null;
// forgeupstar=sample[0-2|-empty]:
// 真实 config 样本 (0=身上装备
// 含 suit/3星选中/付费2行/
// 勾选954, 1=12星满星,
// 2=6星+19/8 errcode4 失败),
// -empty 未 open 空态
const forgeUpStarSample =
  !!forgeUpStarArg;
const forgeUpStarCase = forgeUpStarArg
    === "forgeupstar=sample-empty"
  ? -1
  : Number(forgeUpStarArg?.slice(
      "forgeupstar=sample".length)) || 0;
let forgeUpStarData = null;
// forgesynthesis=sample[0-2|-empty]:
// 真实 config 样本 (0=合成装备/魂玉
// Uitype1 十次钮 10 行, 1=材料/特权
// Uitype2 横条 mergelimit, 2=子菜单
// 过滤变短选中落空双 scroller 双显),
// -empty 未 open 空态
const forgeSynthesisSample =
  !!forgeSynthesisArg;
const forgeSynthesisCase = forgeSynthesisArg
    === "forgesynthesis=sample-empty"
  ? -1
  : Number(forgeSynthesisArg?.slice(
      "forgesynthesis=sample".length)) || 0;
let forgeSynthesisData = null;
// forgewin=sample[0-2|-empty]:
// 真实 config 样本 (子面板
// 升星 sample0 装备, 0=open
// 标题升星/ruleTips 恒隐,
// 1=open 后 close 帧销毁残留,
// 2=同实例重开抛错), -empty
// 未 open 空态
const forgeWinSample = !!forgeWinArg;
const forgeWinCase = forgeWinArg
    === "forgewin=sample-empty"
  ? -1
  : Number(forgeWinArg?.slice(
      "forgewin=sample".length)) || 0;
let forgeWinData = null;
// baptismwin=sample[0-2|-empty]:
// 真实 config 样本 (子面板
// 洗炼 sample0 装备, 0=open
// 标题洗炼/ruleTips 恒隐,
// 1=open 后 close 帧销毁残留,
// 2=同实例重开抛错), -empty
// 未 open 空态
const baptismWinSample = !!baptismWinArg;
const baptismWinCase = baptismWinArg
    === "baptismwin=sample-empty"
  ? -1
  : Number(baptismWinArg?.slice(
      "baptismwin=sample".length)) || 0;
let baptismWinData = null;
// recyclewin=sample[0-2|-empty]:
// 真实 config 样本 (0=回收页
// 子 forgerecycle sample0,
// 1=合成页子 forgesynthesis
// sample0 且回收子已建隐藏,
// 2=open 双子后 close 帧不
// 销毁残留), -empty 未 open
const recycleWinSample = !!recycleWinArg;
const recycleWinCase = recycleWinArg
    === "recyclewin=sample-empty"
  ? -1
  : Number(recycleWinArg?.slice(
      "recyclewin=sample".length)) || 0;
let recycleWinData = null;
// tipsskilldesc=sample[0-2|-empty]:
// 真实 config 样本 (0=全 conds
// 合成入参+真实 StdItems 829 名,
// 1=真实调用形状 {conds:null,desc}
// desc 取真实 SkillsLevelConf
// skillDesc, 2=updateStr 后
// close 清文案 xy 残留),
// -empty 未 updateStr 空态
const tipsSkillDescSample =
  !!tipsSkillDescArg;
const tipsSkillDescCase =
  tipsSkillDescArg
    === "tipsskilldesc=sample-empty"
  ? -1
  : Number(tipsSkillDescArg?.slice(
      "tipsskilldesc=sample".length)) || 0;
let tipsSkillDescData = null;
// tipsmoney=sample[0-2|-empty]:
// 真实 config 样本 (0=真实
// NumericalIcon[1] 金币
// description, 1=富文本合成
// 入参+右下钳制, 2=updateStr
// 后 close 清文案 xy 残留),
// -empty 未 updateStr 空态
const tipsMoneySample = !!tipsMoneyArg;
const tipsMoneyCase =
  tipsMoneyArg === "tipsmoney=sample-empty"
  ? -1
  : Number(tipsMoneyArg?.slice(
      "tipsmoney=sample".length)) || 0;
let tipsMoneyData = null;
// tipsbuff=sample[0-2|-empty]:
// 真实 config 样本 (0=真实
// BuffConf 首行 name, 1=假值
// 入参只定位旧文案残留,
// 2=onResizeUI 后 close 清
// data/txt xy 残留),
// -empty 未 onResizeUI 空态
const tipsBuffSample = !!tipsBuffArg;
const tipsBuffCase =
  tipsBuffArg === "tipsbuff=sample-empty"
  ? -1
  : Number(tipsBuffArg?.slice(
      "tipsbuff=sample".length)) || 0;
let tipsBuffData = null;
// tipsdrop=sample[0-2|-empty]:
// 真实 config 样本 (0=金币+
// 真实 StdItems 首行 name
// 多行, 1=假值入参只定位
// 旧文案残留无居中, 2=
// onResizeUI 后 close 空
// 函数全残留), -empty 未
// onResizeUI 空态
const tipsDropSample = !!tipsDropArg;
const tipsDropCase =
  tipsDropArg === "tipsdrop=sample-empty"
  ? -1
  : Number(tipsDropArg?.slice(
      "tipsdrop=sample".length)) || 0;
let tipsDropData = null;
// tipslookrewards=sample
// [0-2|-empty]: 真实 config
// 样本 (0=真实 Npc 首行
// lookRewardDesc 富文本,
// 1=假值入参整段空跑旧文案
// 位置全残留, 2=updateStr
// 后 close 清文案 xy 残留),
// -empty 未 updateStr 空态
const tipsLookRewardsSample =
  !!tipsLookRewardsArg;
const tipsLookRewardsCase =
  tipsLookRewardsArg
    === "tipslookrewards=sample-empty"
  ? -1
  : Number(tipsLookRewardsArg?.slice(
      "tipslookrewards=sample".length))
    || 0;
let tipsLookRewardsData = null;
// tipssoldiersoul=sample
// [0-2|-empty]: 真实 config
// 三表样本 (0=3号9阶/10级/
// 7星+洗炼"91,10", 1=type9
// s缺失只定位残留,
// 2=updateStr 后 close),
// -empty 未 updateStr 空态
const tipsSoldierSoulSample =
  !!tipsSoldierSoulArg;
const tipsSoldierSoulCase =
  tipsSoldierSoulArg
    === "tipssoldiersoul=sample-empty"
  ? -1
  : Number(tipsSoldierSoulArg?.slice(
      "tipssoldiersoul=sample".length))
    || 0;
let tipsSoldierSoulData = null;
// tipsactor=sample[0-2|-empty]:
// 无配置依赖样本 (0=999->
// 1000 type2 位数增长,
// 1=重复 setData 累积后缩位
// 1000->99 type3, 2=setData
// 后 Naoc 关闭), -empty 未
// setData 空态
const tipsActorSample =
  !!tipsActorArg;
const tipsActorCase =
  tipsActorArg
    === "tipsactor=sample-empty"
  ? -1
  : Number(tipsActorArg?.slice(
      "tipsactor=sample".length))
    || 0;
let tipsActorData = null;
// tipsbossrefresh=sample[0-2|-empty]:
// 真实 config Monster 样本
// (0=BossConfig 行1 沃玛教主
// showwindow1, 1=entityid
// 不存在残留上次图标/名,
// 2=勾选不再提示后重复
// setData 行12 showwindow2
// 再 hide 残留), -empty 未
// setData 空态
const tipsBossRefreshSample =
  !!tipsBossRefreshArg;
const tipsBossRefreshCase =
  tipsBossRefreshArg
    === "tipsbossrefresh=sample-empty"
  ? -1
  : Number(tipsBossRefreshArg?.slice(
      "tipsbossrefresh=sample".length))
    || 0;
let tipsBossRefreshData = null;
// tipsuseitem=sample[0-2|-empty]:
// 真实 config StdItems 样本
// (0=行269 祝福油 icon13003
// showQuality0 普通类型1
// +倒计时, 1=ItemOpenUI
// 行823 麻痹戒指
// icon13363 showQuality5
// 类型4, 2=行269 后
// StdItems 缺失残留再
// 非 userItem hide 残留),
// -empty 未 show 空态
const tipsUseItemSample =
  !!tipsUseItemArg;
const tipsUseItemCase =
  tipsUseItemArg
    === "tipsuseitem=sample-empty"
  ? -1
  : Number(tipsUseItemArg?.slice(
      "tipsuseitem=sample".length))
    || 0;
let tipsUseItemData = null;
// tipsuseitem2=sample[0-2|-empty]:
// 真实 config StdItems 样本
// (0=行383 1转神装包
// icon13255 type131
// dup9999 走类型2 btCount5
// sub 两次到3+倒计时,
// 1=行383 后行412
// 强化石凭证 icon13272
// 背包查无 lbCount 残留3,
// 2=行383 后 StdItems
// 缺失残留再非 userItem
// hide 残留), -empty 未
// show 空态
const tipsUseItem2Sample =
  !!tipsUseItem2Arg;
const tipsUseItem2Case =
  tipsUseItem2Arg
    === "tipsuseitem2=sample-empty"
  ? -1
  : Number(tipsUseItem2Arg?.slice(
      "tipsuseitem2=sample".length))
    || 0;
let tipsUseItem2Data = null;
// tipsgoodequip=sample[0-2|-empty]:
// 真实 config StdItems 样本
// (0=行46 黄金屠龙
// icon10045 showQuality5
// 转生5 倒计时自动穿戴,
// 1=行401 冰雪屠龙
// icon10021 转生19 高战力
// 无倒计时不自动穿戴,
// 2=行46 后 StdItems
// 缺失残留再非 userItem
// hide 残留), -empty 未
// show 空态
const tipsGoodEquipSample =
  !!tipsGoodEquipArg;
const tipsGoodEquipCase =
  tipsGoodEquipArg
    === "tipsgoodequip=sample-empty"
  ? -1
  : Number(tipsGoodEquipArg?.slice(
      "tipsgoodequip=sample".length))
    || 0;
let tipsGoodEquipData = null;
// tipsequipfashion=sample[0-2|-empty]:
// 真实 config StdItems 样本
// (0=行1027 加勒比船长
// sz_show_005 背包 iFbP
// 使用钮, 1=行1059 救主灵刃
// dup9999 btCount3 拆分+
// 使用钮, 2=行1027 后
// StdItems 缺失残留再 close
// 残留), -empty 未
// updateStr 空态
const tipsEquipFashionSample =
  !!tipsEquipFashionArg;
const tipsEquipFashionCase =
  tipsEquipFashionArg
    === "tipsequipfashion=sample-empty"
  ? -1
  : Number(tipsEquipFashionArg?.slice(
      "tipsequipfashion=sample".length))
    || 0;
let tipsEquipFashionData = null;
// tipsinsuffresources=
// sample[0-2|-empty]:
// (0=open(qatYuanbao=4)
// 元宝文案, 1=open(qatBindYb=3)
// 非元宝空文案死分支,
// 2=open(4) close 后不传参
// 重开残留), -empty 未
// open 空态皮肤默认文案
const tipsInsuffResourcesSample =
  !!tipsInsuffResourcesArg;
const tipsInsuffResourcesCase =
  tipsInsuffResourcesArg
    === "tipsinsuffresources=sample-empty"
  ? -1
  : Number(tipsInsuffResourcesArg?.slice(
      "tipsinsuffresources=sample".length))
    || 0;
let tipsInsuffResourcesData = null;
// tipsequipcontrast=
// sample[0-2|-empty]:
// (0=左极品q3套装共鸣 vs
// 右已装备q5 type150 wStar7,
// 1=左type150 q0底图隐藏
// 右特效误用左type不出,
// 2=重复updateStr星行累积),
// -empty 未updateStr空态
const tipsEquipContrastSample =
  !!tipsEquipContrastArg;
const tipsEquipContrastCase =
  tipsEquipContrastArg
    === "tipsequipcontrast=sample-empty"
  ? -1
  : Number(tipsEquipContrastArg?.slice(
      "tipsequipcontrast=sample".length))
    || 0;
let tipsEquipContrastData = null;
// tipsstarlevel=
// sample[0-2|-empty]:
// (0=wStar3 首颗 forge_xx1
// 可见, 1=wStar7 common_xx
// 可见, 2=forge 后只赋
// vis=false 底图空槽图残留),
// -empty 未赋值空态
const tipsStarLevelSample =
  !!tipsStarLevelArg;
const tipsStarLevelCase =
  tipsStarLevelArg
    === "tipsstarlevel=sample-empty"
  ? -1
  : Number(tipsStarLevelArg?.slice(
      "tipsstarlevel=sample".length))
    || 0;
let tipsStarLevelData = null;
// tipsattritem=
// sample[0-2|-empty]:
// (0=attrType1 numsx_11 +250,
// 1=attrType2 sx_num_j 死分支
// +-5, 2=Naoc 入池残留),
// -empty 未赋值空态
const tipsAttrItemSample =
  !!tipsAttrItemArg;
const tipsAttrItemCase =
  tipsAttrItemArg
    === "tipsattritem=sample-empty"
  ? -1
  : Number(tipsAttrItemArg?.slice(
      "tipsattritem=sample".length))
    || 0;
let tipsAttrItemData = null;
// tipsequip=
// sample[0-6|-empty]:
// (0=穿戴 [极]正文+剩余5,
// 1=StdItems 非 package
// setAttr 覆盖+Tips7, 2=
// close 名/bind 清空, 3=
// 药品缺 attrs 抛错 bind
// 残留, 4=穿戴 wStar3 星行
// +紫字标签, 5=bag 触屏
// dup 拆分/使用双钮, 6=
// 穿戴套装 2/3+共鸣),
// -empty 未赋值空态
const tipsEquipSample =
  !!tipsEquipArg;
const tipsEquipCase =
  tipsEquipArg
    === "tipsequip=sample-empty"
  ? -1
  : Number(tipsEquipArg?.slice(
      "tipsequip=sample".length))
    || 0;
let tipsEquipData = null;
// getprops=
// sample[0-2|-empty]:
// (0=商城 check1+挂机
// check0 隐查看 帧 default1,
// 1=consume 本体品质-1+空
// route 帧 undefined, 2=
// route 行缺失 setData 抛错
// 标题不赋), -empty 未赋值
const getPropsSample =
  !!getPropsArg;
const getPropsCase =
  getPropsArg
    === "getprops=sample-empty"
  ? -1
  : Number(getPropsArg?.slice(
      "getprops=sample".length))
    || 0;
let getPropsData = null;
// gaimitem=
// sample[0-2|-empty]:
// (0=途径3+购买组单价,
// 1=无 shopid 隐购买组+
// openParam 未开途径空, 2=
// ShopConfig 中间层缺抛错
// buyGrp 已显价格残留),
// -empty 未赋值
const gaimItemSample =
  !!gaimItemArg;
const gaimItemCase =
  gaimItemArg
    === "gaimitem=sample-empty"
  ? -1
  : Number(gaimItemArg?.slice(
      "gaimitem=sample".length))
    || 0;
let gaimItemData = null;
// giftselect=
// sample[0-2|-empty]:
// (0=select 三项点选第二项,
// 1=行无 select 列表空,
// 2=open 假值残留勾清
// cur 残留), -empty 未赋值
const giftSelectSample =
  !!giftSelectArg;
const giftSelectCase =
  giftSelectArg
    === "giftselect=sample-empty"
  ? -1
  : Number(giftSelectArg?.slice(
      "giftselect=sample".length))
    || 0;
let giftSelectData = null;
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
const buildGiftSelectSample =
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
// giftshow=
// sample[0-2|-empty]:
// (0=rewards 四项, 1=open
// 空数组赋空列表, 2=open
// 假值残留), -empty 未赋值
const giftShowSample =
  !!giftShowArg;
const giftShowCase =
  giftShowArg
    === "giftshow=sample-empty"
  ? -1
  : Number(giftShowArg?.slice(
      "giftshow=sample".length))
    || 0;
let giftShowData = null;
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
const buildGiftShowSample =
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

// commondialog=
// sample[0-2|-empty]:
// (0=标题+舞台尺寸+OnAdded,
// 1=hideBtn/topBtn 赋 false
// 恒真, 2=OnRemoved 泄漏),
// -empty 未赋值
const commonDialogSample =
  !!commonDialogArg;
const commonDialogCase =
  commonDialogArg
    === "commondialog=sample-empty"
  ? -1
  : Number(commonDialogArg?.slice(
      "commondialog=sample".length))
    || 0;
let commonDialogData = null;

// 通用对话框基类 CommonDialog
// 覆盖层数据: 无参数未赋值
// 空态; sample0-2 样本
// (0=标题+舞台尺寸+OnAdded,
// 1=hideBtn/topBtn 赋 false
// 恒真关按钮隐藏+定时,
// 2=OnRemoved 显形他人+
// closeBtn 重复绑泄漏)。
const buildCommonDialogSample =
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
// commontarbtn=
// sample[0-2|-empty]:
// (0=hc_tab_hc 选中 down,
// 1=data null 照拼 null1/2,
// 2=prev 重赋空串拼 1/2),
// -empty 未赋值
const commonTarBtnSample =
  !!commonTarBtnArg;
const commonTarBtnCase =
  commonTarBtnArg
    === "commontarbtn=sample-empty"
  ? -1
  : Number(commonTarBtnArg?.slice(
      "commontarbtn=sample".length))
    || 0;
let commonTarBtnData = null;
const buildCommonTarBtnSample =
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
// circletips=
// sample[0-2|-empty]:
// (0=open 传0 播特效,
// 1=点热区关窗开 RoleView[2,0],
// 2=getZSRed 红点弹窗判定),
// -empty 未赋值
const circleTipsSample =
  !!circleTipsArg;
const circleTipsCase =
  circleTipsArg
    === "circletips=sample-empty"
  ? -1
  : Number(circleTipsArg?.slice(
      "circletips=sample".length))
    || 0;
let circleTipsData = null;
const buildCircleTipsSample =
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
// commonview=
// sample[0-2|-empty]:
// (0=Jump 智能回收前往查看,
// 1=UseItem 确认用物,
// 2=GoToMap 驻守点确定 noop),
// -empty 未赋值
const commonViewSample =
  !!commonViewArg;
const commonViewCase =
  commonViewArg
    === "commonview=sample-empty"
  ? -1
  : Number(commonViewArg?.slice(
      "commonview=sample".length))
    || 0;
let commonViewData = null;
const buildCommonViewSample =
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
// versionupdate=
// sample[0-2|-empty]:
// (0=case21开窗, 1=点确定reload透出,
// 2=close移监听解绑Naoc),
// -empty 未赋值
const versionUpdateSample =
  !!versionUpdateArg;
const versionUpdateCase =
  versionUpdateArg
    === "versionupdate=sample-empty"
  ? -1
  : Number(versionUpdateArg?.slice(
      "versionupdate=sample".length))
    || 0;
let versionUpdateData = null;
const buildVersionUpdateSample =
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
// activitycommon=
// sample[0-2|-empty]:
// (0=活动说明, 1=战令未开,
// 2=驻守点知道了关窗),
// -empty 未赋值
const activityCommonSample =
  !!activityCommonArg;
const activityCommonCase =
  activityCommonArg
    === "activitycommon=sample-empty"
  ? -1
  : Number(activityCommonArg?.slice(
      "activitycommon=sample".length))
    || 0;
let activityCommonData = null;
const buildActivityCommonSample =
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
// yyfuli=
// sample[0-2|-empty]:
// (0=三钮全在+红点展开,
// 1=id1全领/id3活动缺只剩
// 会员钮并透出关窗,
// 2=点子钮 YYClick 置位后
// RuleIcon 点击被吞不收起),
// -empty 未赋值
const yyFuliSample = !!yyFuliArg;
const yyFuliCase =
  yyFuliArg === "yyfuli=sample-empty"
  ? -1
  : Number(yyFuliArg?.slice(
      "yyfuli=sample".length)) || 0;
let yyFuliData = null;
const buildYyFuliSample = (page) => {
  if (page == null || page === -1)
    return yyPlatformFuliSkinData({});
  if (page === 1 || page === "1")
    return yyPlatformFuliSkinData({
      env: {
        yyInfo: { YYNoviceGift: 1 },
        activity10027: null,
        openWins: {
          YYWxGiftWin: true,
          YYLobbyPrivilegesWin: true } },
      events: [{ type: "createTar" },
        { type: "clickRule" },
        { type: "updateRule" }] });
  if (page === 2 || page === "2")
    return yyPlatformFuliSkinData({
      env: { activity10027:
        { id: 10027 } },
      events: [{ type: "createTar" },
        { type: "updateRule" },
        { type: "clickRule" },
        { type: "clickChild",
          childType: 2 },
        { type: "clickRule" }] });
  return yyPlatformFuliSkinData({
    env: { pfID: 10001, loginWay: 1,
      yyInfo: { YYNoviceGift: 0 },
      activity10027: { id: 10027 } },
    events: [{ type: "createTar" },
      { type: "clickRule" },
      { type: "updateRule" }] });
};
// yywxgift=
// YYWxGiftWinSkin 单宿主
// sample[0-2|-empty]:
// -empty 未赋值空态
// (0=open赋492奖励+输入
// 激活码点领取透出send26_63,
// 1=配置缺itemData残留+
// 纯空格静默return,
// 2=post2680成功payResult+
// updateCode死代码未知错误)。
const buildYyWxGiftSample =
  (page) => {
  if (page == null || page === -1)
    return yyWxGiftSkinData({});
  if (page === 1 || page === "1") {
    const first = yyWxGiftSkinData({
      events: [{ type: "initUI" },
        { type: "open" }] });
    return yyWxGiftSkinData({
      prev: first,
      env: { activityConfig: null },
      events: [{ type: "open" },
        { type: "input",
          value: "   " },
        { type: "clickGet" }] });
  }
  if (page === 2 || page === "2")
    return yyWxGiftSkinData({
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "post2680", code: 0 },
        { type: "updateCode" }] });
  return yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "input",
        value: " YYCODE1 " },
      { type: "clickGet" }] });
};
const yyWxGiftSample = !!yyWxGiftArg;
const yyWxGiftCase =
  yyWxGiftArg === "yywxgift=sample-empty"
  ? -1
  : Number(yyWxGiftArg?.slice(
      "yywxgift=sample".length)) || 0;
let yyWxGiftData = null;
// yylobby=
// YYLobbyPrivilegesWinSkin
// 三宿主 sample[0-2|-empty]:
// -empty 未赋值空态
// (0=YY新手礼未领点领取透出
// send25_3, 1=登录礼页三态+
// 点行send25_4, 2=非YY贵族礼
// 页+downImg透出+Tips94;
// 样本配置合成, 真实为空表)。
const buildYyLobbySample =
  (page) => {
  if (page == null || page === -1)
    return yyLobbyPrivilegesSkinData({});
  // 合成样本 env (真实
  // YYMemberConfig 为空表)
  const cfg = {
    freshmanGift: [
      { id: 1, type: 0, count: 1 },
      { id: 2, type: 0, count: 2 }],
    loginGift: {
      a: [{ id: 3, type: 0, count: 1 }],
      b: [{ id: 4, type: 0, count: 1 }],
      c: [{ id: 5, type: 0, count: 1 }] },
    nobleGift: {
      a: [{ id: 8, type: 0, count: 1 }],
      b: [{ id: 9, type: 0, count: 1 }],
      c: [{ id: 10, type: 0, count: 1 }],
      d: [{ id: 11, type: 0, count: 1 }] } };
  const yyEnv = {
    pfID: 10001, loginWay: "yy",
    yyInfo: { YYNoviceGift: 0,
      YYLoginDay: 2, YYLoginGift: 2,
      YYLevelGift: 0, YYNobleGift: 0,
      YYIdentity: 2 },
    yyMemberConfig: cfg, level: 50,
    redCounts: { "1_2": 2 } };
  if (page === 1 || page === "1")
    return yyLobbyPrivilegesSkinData({
      env: yyEnv,
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "tabTouch", index: 1 },
        { type: "clickGift", index: 0 }] });
  if (page === 2 || page === "2")
    return yyLobbyPrivilegesSkinData({
      env: { yyMemberConfig: cfg },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickDown" },
        { type: "tabTouch", index: 3 },
        { type: "clickReceive" }] });
  return yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
};
const yyLobbySample = !!yyLobbyArg;
const yyLobbyCase =
  yyLobbyArg === "yylobby=sample-empty"
  ? -1
  : Number(yyLobbyArg?.slice(
      "yylobby=sample".length)) || 0;
let yyLobbyData = null;
// yymember=
// YYMemberWinSkin 三宿主
// sample[0-2|-empty]:
// -empty 未赋值空态
// (0=会员5级新服页点可领
// send25_7 后切日常福利点
// 每日 send25_8, 1=非会员
// 开通组+openYYVip 透出+
// 每周页, 2=会员等级不足
// 7~8级页点宿主 openYYVip
// 透出; 样本配置合成, 真实
// YYVIPConfig 为空表)。
const buildYyMemberSample =
  (page) => {
  if (page == null || page === -1)
    return yyMemberSkinData({});
  const cfg = {
    newServerGiftDisplay: {
      0: [
        { index: 1, viplvl: 1,
          YYdesc: "会员专属",
          itemDesc: "新服礼一",
          item: { id: 101, type: 0, count: 1 } },
        { index: 2, viplvl: 3,
          itemDesc: "新服礼二",
          titleImg: "YY_t_gift2" }],
      1: [
        { index: 3, viplvl: 4,
          item: { id: 102, type: 0, count: 1 } },
        { index: 4, viplvl: 6,
          item: { id: 103, type: 0, count: 1 } }],
      2: [
        { index: 5, viplvl: 7,
          item: { id: 104, type: 0, count: 1 } },
        { index: 6, viplvl: 8,
          item: { id: 105, type: 0, count: 1 } }] },
    dailyGiftDisplay: {
      a: { type: 1, index: 1, viplvl: 1,
        item: { id: 101, type: 0, count: 1 },
        itemDesc: "每日一", yyDesc: "会员价",
        originalprice: 100, yb: 10 },
      b: { type: 1, index: 2, viplvl: 3,
        item: { id: 999, type: 0, count: 1 } },
      c: { type: 1, index: 3, viplvl: 9,
        item: { id: 102, type: 0, count: 1 } } },
    weeklyGiftDisplay: {
      a: { type: 2, index: 1, viplvl: 2,
        item: { id: 103, type: 0, count: 1 },
        yb: 50 },
      b: { type: 2, index: 2, viplvl: 5,
        item: { id: 104, type: 0, count: 1 } },
      c: { type: 2, index: 3, viplvl: 1,
        item: { id: 105, type: 0, count: 1 } } } };
  const vipEnv = {
    yyMemberInfo: { isYYVip: true,
      YYVipLv: 5, newServerGift: 1,
      everyDayGift: 2, everyWeekGift: 0 },
    yyVipConfig: cfg,
    stdItems: { 101: { name: "样本剑" },
      102: { name: "样本甲" } } };
  if (page === 1 || page === "1")
    return yyMemberSkinData({
      env: { yyMemberInfo:
          { isYYVip: false, YYVipLv: 0 },
        yyVipConfig: cfg,
        stdItems: vipEnv.stdItems },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickOpenYY" },
        { type: "tabTouch", index: 1 },
        { type: "tabBarChange", index: 1 }] });
  if (page === 2 || page === "2")
    return yyMemberSkinData({
      env: vipEnv,
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "tabBarChange", index: 2 },
        { type: "clickGift", index: 0 }] });
  return yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickGift", index: 1 },
      { type: "tabTouch", index: 1 },
      { type: "clickFuli", index: 0 }] });
};
const yyMemberSample = !!yyMemberArg;
const yyMemberCase =
  yyMemberArg === "yymember=sample-empty"
  ? -1
  : Number(yyMemberArg?.slice(
      "yymember=sample".length)) || 0;

// yychaowan=
// YYChaoWanWinSkin 双宿主
// sample[0-2|-empty]:
// -empty 未赋值空态
// (0=vip6 特权页点可领
// (0=vip6 特权页点可领
// send25_10 后切每日页点
// 未领 send25_11, 1=info 缺
// exchangeChaoWan
// openChaoWanVip 透出+每日
// 页点领取 Tips101,
// 2=已领特权行再点照样
// send25_10 后 tabTouch5
// 两 Scroller 全显残留;
// 样本配置合成, 真实
// GameVIPConfig 为空表)。
const buildYyChaoWanSample =
  (page) => {
  if (page == null || page === -1)
    return yyChaoWanSkinData({});
  const cfg = {
    vipGiftDisplay: {
      a: { index: 1, viplvl: 1,
        rewards: [{ id: 101, type: 0,
          count: 1 }] },
      b: { index: 2, viplvl: 3,
        rewards: [{ id: 102, type: 0,
          count: 1 },
          { id: 103, type: 0, count: 2 }] },
      c: { index: 3, viplvl: 9,
        rewards: [{ id: 104, type: 0,
          count: 1 }] } },
    dailyGiftDisplay: {
      a: { index: 1, viplvl: 1,
        rewards: [{ id: 101, type: 0,
          count: 1 }] },
      b: { index: 2, viplvl: 3,
        rewards: [{ id: 102, type: 0,
          count: 1 }] },
      c: { index: 3, viplvl: 9,
        rewards: [{ id: 103, type: 0,
          count: 1 }] } } };
  const vipEnv = {
    gameVipConfig: cfg,
    yyChaowanInfo: {
      vipGift: 1, dailyGift: 2 },
    vip: 6 };
  if (page === 1 || page === "1")
    return yyChaoWanSkinData({
      env: { gameVipConfig: cfg,
        yyChaowanInfo: null, vip: 0 },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickExchange" },
        { type: "tabTouch", index: 1 },
        { type: "clickDaily", index: 0 }] });
  if (page === 2 || page === "2")
    return yyChaoWanSkinData({
      env: vipEnv,
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickGift", index: 0 },
        { type: "tabTouch", index: 1 },
        { type: "tabTouch", index: 5 }] });
  return yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickGift", index: 1 },
      { type: "tabTouch", index: 1 },
      { type: "clickDaily", index: 0 }] });
};
const yyChaoWanSample = !!yyChaoWanArg;
const yyChaoWanCase =
  yyChaoWanArg === "yychaowan=sample-empty"
  ? -1
  : Number(yyChaoWanArg?.slice(
      "yychaowan=sample".length)) || 0;

// qqlobby=
// QQLobbyPrivilegesWinSkin
// 三宿主 sample[0-2|-empty]:
// -empty 未赋值空态
// (0=QQ level50 新手未领
// clickReceive send32_8 后
// 切成长页点已领行照样
// send32_9, 1=真实 isQQpf
// 恒假新手 disabled 点领取
// Tips127 后切每日页,
// 2=新手/每日全领已领图显
// 后 tabTouch5 五件全隐
// 残留; 样本配置合成, 真实
// PlatformQQConfig/
// LoginQQConfig 为空表、
// isQQpf 写死恒假)。
const buildQqLobbySample =
  (page) => {
  if (page == null || page === -1)
    return qqLobbyPrivilegesSkinData({});
  const env = {
    platformQQConfig: {
      reward1: [{ id: 101, type: 0,
          count: 1 },
        { id: 102, type: 0, count: 2 }],
      reward2: [{ id: 103, type: 0,
        count: 1 }] },
    loginQQConfig: {
      a: { id: 1, level: 10,
        reward: [{ id: 101, type: 0,
          count: 1 }] },
      b: { id: 2, level: 30,
        reward: [{ id: 102, type: 0,
          count: 1 },
          { id: 103, type: 0, count: 2 }] },
      c: { id: 3, level: 99,
        reward: [{ id: 104, type: 0,
          count: 1 }] } },
    qqGiftInfo: { ifRegisterGift: 0,
      isActiveGift: 0, isLevelGift: 1 },
    level: 50, isQQpf: true,
    loginWay: 1 };
  if (page === 1 || page === "1")
    return qqLobbyPrivilegesSkinData({
      env: { ...env, isQQpf: false },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickReceive" },
        { type: "tabTouch", index: 2 }] });
  if (page === 2 || page === "2")
    return qqLobbyPrivilegesSkinData({
      env: { ...env, qqGiftInfo: {
        ifRegisterGift: 1,
        isActiveGift: 1,
        isLevelGift: 7 } },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "tabTouch", index: 2 },
        { type: "tabTouch", index: 5 }] });
  return qqLobbyPrivilegesSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" },
      { type: "tabTouch", index: 1 },
      { type: "clickGift", index: 0 }] });
};
const qqLobbySample = !!qqLobbyArg;
const qqLobbyCase =
  qqLobbyArg === "qqlobby=sample-empty"
  ? -1
  : Number(qqLobbyArg?.slice(
      "qqlobby=sample".length)) || 0;
// QQ 超级会员福利窗双宿主
// QQVipFuLiSkin+QQVipCodeSkin
// sample[0-2|-empty]:
// -empty 未赋值空态
// (0=累充12000 已达 open
// clickCopy 只透出后
// clickCode 开二维码子窗,
// 1=累充3000 未达 lab 微信号
// 文案 need7000 灰化点复制
// 弹 System98, 2=累充9999
// need1 点二维码弹 System98
// 后点充值 onPay 空参;
// kfQQ 合成样本)。
const buildQqVipFuLiSample =
  (page) => {
  if (page == null || page === -1)
    return qqVipFuLiSkinData({});
  if (page === 1 || page === "1")
    return qqVipFuLiSkinData({
      env: { rechargeSum: 3000,
        kfQQ: "10000" },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickCopy" }] });
  if (page === 2 || page === "2")
    return qqVipFuLiSkinData({
      env: { rechargeSum: 9999,
        kfQQ: "10000" },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickCode" },
        { type: "clickRecharge" }] });
  return qqVipFuLiSkinData({
    env: { rechargeSum: 12000,
      kfQQ: "10000" },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickCopy" },
      { type: "clickCode" }] });
};
const qqVipFuLiSample = !!qqVipFuLiArg;
const qqVipFuLiCase =
  qqVipFuLiArg === "qqvipfuli=sample-empty"
  ? -1
  : Number(qqVipFuLiArg?.slice(
      "qqvipfuli=sample".length)) || 0;
// 360 福利双宿主
// FuLi360WinSkin+
// Fuli360AttestationWinSkin
// 核对样本: 无参数未赋值
// 空态; sample[0-2|-empty] 样本
// (0=合成配置未认证未领
// clickAttestGet 走
// ActorInfoFunction 只透出后
// clickDawanjiaGet send32_11,
// 1=已认证未领 clickAttestGet
// send32_14(1,1), 2=真实空表
// 双已领大玩家自动关窗
// 隐钮点击弹 Tips152)。
const buildFuli360Sample =
  (page) => {
  const synth = {
    reward1: {
      1: { id: 1001, count: 1 },
      2: { id: 1002, count: 2 },
      3: { id: 1003, count: 3 } },
    authentication: [
      { id: 2001, count: 1 },
      { id: 2002, count: 1 } ] };
  if (page == null || page === -1)
    return fuli360SkinData({});
  if (page === 1 || page === "1")
    return fuli360SkinData({
      env: { config: synth,
        info: { dawanjiaFlag: 0,
          fcm: 1, fcmGiftFlag: 0 } },
      events: [{ type: "initUI" },
        { type: "openAttest" },
        { type: "openDawanjia" },
        { type: "clickAttestGet" }] });
  if (page === 2 || page === "2")
    return fuli360SkinData({
      env: { config: {},
        info: { dawanjiaFlag: 1,
          fcm: 1, fcmGiftFlag: 1 } },
      events: [{ type: "initUI" },
        { type: "openAttest" },
        { type: "openDawanjia" },
        { type: "clickAttestGet" }] });
  return fuli360SkinData({
    env: { config: synth,
      info: { dawanjiaFlag: 0,
        fcm: 0, fcmGiftFlag: 0 },
      userCm: null },
    events: [{ type: "initUI" },
      { type: "openAttest" },
      { type: "openDawanjia" },
      { type: "clickAttestGet" },
      { type: "clickDawanjiaGet" }] });
};
const fuli360Sample = !!fuli360Arg;
const fuli360Case =
  fuli360Arg === "fuli360=sample-empty"
  ? -1
  : Number(fuli360Arg?.slice(
      "fuli360=sample".length)) || 0;
let fuli360Data = null;
// 7game 样本: 0=合成 limit
// 未达标灰化 clickCopy 弹
// System98+微信有码
// send26_63+post26_80(0)
// send32_11, 1=达标显 QQ
// 复制只透出+已领弹 Tips124,
// 2=真实空表 NaN 显 QQ+
// post32_4 已领自动关微信窗。
const buildFuli7gameSample =
  (page) => {
  if (page == null || page === -1)
    return fuli7gameSkinData({});
  if (page === 1 || page === "1")
    return fuli7gameSkinData({
      env: { config: { limit: 10000 },
        rechargeSum: 10000,
        info: { isWxGift: 1 } },
      events: [{ type: "initUI" },
        { type: "openVip" },
        { type: "openWx" },
        { type: "clickCopy" },
        { type: "clickWxBuy",
          input: "SYNTH-CODE" }] });
  if (page === 2 || page === "2")
    return fuli7gameSkinData({
      env: { config: {},
        rechargeSum: 0,
        info: { isWxGift: 0 } },
      events: [{ type: "initUI" },
        { type: "openVip" },
        { type: "openWx" },
        { type: "post32_4",
          info: { isWxGift: 1 } }] });
  return fuli7gameSkinData({
    env: { config: { limit: 10000 },
      rechargeSum: 2500,
      info: { isWxGift: 0 } },
    events: [{ type: "initUI" },
      { type: "openVip" },
      { type: "openWx" },
      { type: "clickCopy" },
      { type: "clickWxBuy",
        input: "SYNTH-CODE" },
      { type: "post26_80", code: 0 }] });
};
const fuli7gameSample = !!fuli7gameArg;
const fuli7gameCase =
  fuli7gameArg === "fuli7game=sample-empty"
  ? -1
  : Number(fuli7gameArg?.slice(
      "fuli7game=sample".length)) || 0;
let fuli7gameData = null;
// sogou 样本: 0=合成 limit
// 未达标灰化 clickCopy 弹
// System98+微信有码
// send26_63+post26_80(0)
// send32_24, 1=达标显 QQ
// 复制只透出+已领弹 Tips124,
// 2=真实空表 NaN 显 QQ+
// postSogouGift 已领自动关。
const buildFuliSogouSample =
  (page) => {
  if (page == null || page === -1)
    return fuliSogouSkinData({});
  if (page === 1 || page === "1")
    return fuliSogouSkinData({
      env: { config: { limit: 10000 },
        rechargeSum: 10000,
        info: { isWxGift: 1 } },
      events: [{ type: "initUI" },
        { type: "openVip" },
        { type: "openWx" },
        { type: "clickCopy" },
        { type: "clickWxBuy",
          input: "SYNTH-CODE" }] });
  if (page === 2 || page === "2")
    return fuliSogouSkinData({
      env: { config: {},
        rechargeSum: 0,
        info: { isWxGift: 0 } },
      events: [{ type: "initUI" },
        { type: "openVip" },
        { type: "openWx" },
        { type: "postSogouGift",
          info: { isWxGift: 1 } }] });
  return fuliSogouSkinData({
    env: { config: { limit: 10000 },
      rechargeSum: 2500,
      info: { isWxGift: 0 } },
    events: [{ type: "initUI" },
      { type: "openVip" },
      { type: "openWx" },
      { type: "clickCopy" },
      { type: "clickWxBuy",
        input: "SYNTH-CODE" },
      { type: "post26_80", code: 0 }] });
};
const fuliSogouSample = !!fuliSogouArg;
const fuliSogouCase =
  fuliSogouArg === "fulisogou=sample-empty"
  ? -1
  : Number(fuliSogouArg?.slice(
      "fulisogou=sample".length)) || 0;
let fuliSogouData = null;
// sogou 微端样本: 0=loginWay3
// 未领显领取钮+红点合成
// reward2 两行 clickReceive
// send32_25, 1=非微端等级51
// 显下载钮+红点真实空表
// rewards 空 clickMicroDown
// 只透出后关窗不再弹,
// 2=已领 flag1 receiveImg 显
// 红点隐已领照样 send32_25。
const buildFuliSogouMicroSample =
  (page) => {
  if (page == null || page === -1)
    return fuliSogouMicroSkinData({});
  if (page === 1 || page === "1")
    return fuliSogouMicroSkinData({
      env: { config: {},
        info: { microGiftFlag: 0 },
        loginWay: 0, payerLevel: 51 },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickMicroDown" },
        { type: "clickClose" }] });
  if (page === 2 || page === "2")
    return fuliSogouMicroSkinData({
      env: { config: {},
        info: { microGiftFlag: 1 },
        loginWay: 3 },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickReceive" }] });
  return fuliSogouMicroSkinData({
    env: { config: { reward2: [
        { type: 1, id: 1, count: 100 },
        { type: 1, id: 2, count: 5 }] },
      info: { microGiftFlag: 0 },
      loginWay: 3 },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
};
const fuliSogouMicroSample
  = !!fuliSogouMicroArg;
const fuliSogouMicroCase =
  fuliSogouMicroArg
    === "fulisogoumicro=sample-empty"
  ? -1
  : Number(fuliSogouMicroArg?.slice(
      "fulisogoumicro=sample".length)) || 0;
let fuliSogouMicroData = null;
// Ku25 超级 VIP 样本: 0=合成
// limit 达标 qq 显复制成功+
// onPay 只透出, 1=真实空表
// limit undefined qq 恒隐复制
// 弹 System98, 2=等号达标+
// 手机版复制不支持。
const buildKu25SuperVipSample =
  (page) => {
  if (page == null || page === -1)
    return ku25SuperVipSkinData({});
  if (page === 1 || page === "1")
    return ku25SuperVipSkinData({
      env: { config: {},
        rechargeSum: 999999 },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickCopy" }] });
  if (page === 2 || page === "2")
    return ku25SuperVipSkinData({
      env: { config: { limit: 10000 },
        rechargeSum: 10000,
        kfQQ: "SYNTH-QQ",
        isMobile: true },
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickCopy" }] });
  return ku25SuperVipSkinData({
    env: { config: { limit: 10000 },
      rechargeSum: 15000,
      kfQQ: "SYNTH-QQ" },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickCopy" },
      { type: "clickRecharge" }] });
};
const ku25SuperVipSample
  = !!ku25SuperVipArg;
const ku25SuperVipCase =
  ku25SuperVipArg
    === "ku25supervip=sample-empty"
  ? -1
  : Number(ku25SuperVipArg?.slice(
      "ku25supervip=sample".length)) || 0;
let ku25SuperVipData = null;
// VIP 二维码窗三宿主样本:
// 0=QQ open, 1=4366 任意点击
// 关窗, 2=鲁大师 close 游离
// 表达式。
const buildVipCodeSample =
  (page) => {
  if (page == null || page === -1)
    return vipCodeSkinData({});
  if (page === 1)
    return vipCodeSkinData({
      host: "f4366",
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "clickAny" }] });
  if (page === 2)
    return vipCodeSkinData({
      host: "ludashi",
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "close" }] });
  return vipCodeSkinData({
    host: "qq",
    events: [{ type: "initUI" },
      { type: "open" }] });
};
const vipCodeSample = !!vipCodeArg;
const vipCodeCase = vipCodeCaseEarly;
let vipCodeData = null;

let qqVipFuLiData = null;
let qqLobbyData = null;
let yyChaoWanData = null;
let yyMemberData = null;
const listItemsFor = buffSample || achieveSample || detailSample
  || mailSample || friendSample || teamSample
  || guildSample || bagSample || warehouseSample
  || shopSample || roleSample || titleSample
  || strengthenSample || fashionSample
  || blessSample || circleSample
  || meridianSample || skillSample
  || ghostSample || soulSample
  || taskSample || settingSample
  || chatSample || bossSample
  || dealsSample || rolePetSample
  || ruleSample || fuliSample
  || tradeSample || fubenSample
  || copiesSample || worshipSample
  || rankSample || flySample
  || vipSample || cumulSample
  || donationSample || firstChargeSample
  || secondChargeSample
  || onlineRewardsSample
  || secretLandSample
  || autoReviveSample
  || mapMaxSample
  || mapMiniSample
  || callSample
  || violentSample || bossBoxSample
  || washRedSample || shabakSample
  || npcSample || rechargeSample
  || rechargeGameCatSample
  || rechargeRequestSample
  || recharge4366Sample
  || rechargeQrCodeSample
  || rechargeQqSample
  || rechargeF1Sample
  || forgeSample
  || forgeRecordSample
  || forgeRecycleSample
  || forgeRefiningSample
  || forgeUpStarSample
  || forgeSynthesisSample
  || forgeWinSample
  || baptismWinSample
  || recycleWinSample
  || tipsSkillDescSample
  || tipsMoneySample
  || tipsBuffSample
  || tipsDropSample
  || tipsLookRewardsSample
  || tipsSoldierSoulSample
  || tipsActorSample
  || tipsBossRefreshSample
  || tipsUseItemSample
  || tipsUseItem2Sample
  || tipsGoodEquipSample
  || tipsEquipFashionSample
  || tipsInsuffResourcesSample
  || tipsEquipContrastSample
  || tipsStarLevelSample
  || tipsAttrItemSample
  || tipsEquipSample ? null
  : itemsPerList === null ? null
  : () => Array.from({ length: itemsPerList }, () => ({}));
const skin = parseExmlSkin(readFileSync(join(webRoot, skinRel), "utf8"));
const resIndex = parseResIndex(JSON.parse(readFileSync(
  join(webRoot, "resource_Publish/default.res.json"), "utf8")));

// skinName 类名索引: 扫 eui_skins 全部 exml 的 class 属性
// (615 个类名全唯一), 引用皮肤按需解析并缓存
const skinFiles = new Map(); // className -> 绝对路径
const scanSkins = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) scanSkins(p);
    else if (e.name.endsWith(".exml")) {
      const m = readFileSync(p, "utf8").match(/<e:Skin[^>]*\bclass="([^"]*)"/);
      if (m) skinFiles.set(m[1], p);
    }
  }
};
scanSkins(join(webRoot, "resource/eui_skins"));
const skinCache = new Map();
const skinFor = (className) => {
  if (!skinCache.has(className)) {
    const file = skinFiles.get(className);
    skinCache.set(className, file
      ? parseExmlSkin(readFileSync(file, "utf8")) : null);
  }
  return skinCache.get(className);
};

// MainBottom 主按钮 iconDisplay 运行时换图 (旧 MainBottomView
// .initUI btns 表): 先在探针清单上应用, 换图后的图集才收得全;
// PlayFunConfig 只核对 configid 行存在, 不影响换图
const isMainBottom = skin.className === "MainBottomSkin";
let playFunConfig = null;
let configTables = null;
const cfgFile = join(webRoot, "resource_Publish/cfg/config.xml");
if ((isMainBottom || buffSample || achieveSample || detailSample
    || mailSample || friendSample || teamSample
    || guildSample || bagSample || warehouseSample
  || shopSample || roleSample || titleSample
    || strengthenSample || fashionSample
    || blessSample || circleSample
    || meridianSample || skillSample
    || ghostSample || soulSample
    || taskSample || settingSample
    || bossSample || dealsSample || rolePetSample
    || ruleSample || fuliSample
    || tradeSample || fubenSample
    || copiesSample || worshipSample
    || rankSample || flySample
    || vipSample || cumulSample
    || donationSample || firstChargeSample
    || secondChargeSample
    || onlineRewardsSample
    || secretLandSample
    || autoReviveSample
    || mapMaxSample
    || mapMiniSample
    || callSample
    || violentSample || bossBoxSample
    || washRedSample || shabakSample
    || npcSample || rechargeSample
        || rechargeGameCatSample
        || rechargeQqSample
        || rechargeF1Sample
        || forgeSample
        || forgeRecordSample
        || forgeRecycleSample
        || forgeRefiningSample
        || forgeUpStarSample
        || forgeSynthesisSample
        || forgeWinSample
        || baptismWinSample
        || recycleWinSample
        || tipsSkillDescSample
        || tipsMoneySample
        || tipsBuffSample
        || tipsDropSample
        || tipsLookRewardsSample
        || tipsSoldierSoulSample
        || tipsBossRefreshSample
        || tipsUseItemSample
        || tipsUseItem2Sample
        || tipsGoodEquipSample
        || tipsEquipFashionSample)
    && existsSync(cfgFile)) {
  const pkg = await parseConfigPackage(readFileSync(cfgFile));
  playFunConfig = pkg.raw.PlayFunConfig ?? null;
  configTables = pkg.tables;
}
let effectiveListItemsFor = listItemsFor;
if (buffSample) {
  if (!configTables) {
    console.error("buffs=sample 需 config.xml"); process.exit(2);
  }
  const rows = [...configTables.buffs.values()];
  const pick = (show, n) =>
    rows.filter((r) => r.iconshow === show).slice(0, n);
  const sampleBuffs = [...pick(1, 3), ...pick(2, 1), ...pick(3, 1),
    ...pick(5, 1), ...pick(4, 5), configTables.buff(244),
    rows.find((r) => r.iconshow == null)].filter(Boolean)
    .map((r) => ({ id: r.id }));
  const buffData = mainBottomBuffData(sampleBuffs,
    (id) => configTables.buff(id),
    { now: 0, buffCDInfo: { [sampleBuffs[0].id]: 5000 } });
  const ack = new AckList();
  ack.update({ recog: 1, name: "样本甲", lv: "5转84",
    guild: "样本行会", job: 1 }, { now: 0 });
  ack.update({ recog: 2, name: "样本乙", lv: "Lv80",
    guild: "", job: 2 }, { now: 0 });
  ack.select(1);
  sampleData = { buffData, ackItems: ack.items(), sampleBuffs };
  effectiveListItemsFor = mainBottomListItemsFor(sampleData);
}
if (achieveSample) {
  if (!configTables) {
    console.error("achieve=sample 需 config.xml"); process.exit(2);
  }
  const page1Ids = [...(configTables.achieveByPage.get(1)?.keys()
    ?? [])].sort((a, b) => a - b).slice(0, 6);
  const store = new AchievementStore();
  store.setConfProviders({
    achieveNameFor: (id) => configTables.achieveConf(id)?.name
      ?? null,
  });
  const states = [1, 0, 2, 1, 0, 2];
  const w = new Writer().i8(1).i32(page1Ids.length);
  page1Ids.forEach((id, i) => {
    w.i32(id).i32(10).i32(states[i] === 0 ? 4 : 10)
      .i32(0).i32(0).i8(states[i]);
  });
  store.apply(28, 1, new Reader(w.bytes()));
  store.apply(28, 3, new Reader(new Writer().i8(2).i8(1).i8(3)
    .bytes()));
  const mw = new Writer().i32(1).i8(2)
    .i32(page1Ids[0]).i32(1).i32(page1Ids[1]).i32(0);
  store.apply(28, 11, new Reader(mw.bytes()));
  achieveData = achievementSkinData({
    store, tables: configTables, tabIndex: 0,
    popularity: 12345, playerLevel: 40, circle: 0, openDay: 8,
    medalAttribFor: (id, isNext) => isNext
      ? ["样本属性甲+9", "样本属性乙+9"]
      : ["样本属性甲+5", "样本属性乙+5"],
  });
  effectiveListItemsFor = achievementListItemsFor(achieveData);
}
if (detailSample) {
  if (!configTables) {
    console.error("detail=sample 需 config.xml"); process.exit(2);
  }
  let rows = 0, awardRows = 0, missingNames = 0, best = null;
  for (const [page, byId] of configTables.achieveByPage) {
    for (const row of byId.values()) {
      rows++;
      const d = achievementDetailSkinData(
        { tables: configTables, pageIndex: page, achieveId: row.id });
      awardRows += d.awardItems.length;
      missingNames += d.missingAwardNames;
      if (!best || d.awardItems.length > best.data.awardItems.length) {
        best = { page, id: row.id, data: d };
      }
    }
  }
  detailAudit = { rows, awardRows, missingNames,
    page: best.page, id: best.id };
  detailData = best.data;
  effectiveListItemsFor = achievementDetailListItemsFor(detailData);
}
if (mailSample) {
  if (!configTables) {
    console.error("mail=sample 需 config.xml"); process.exit(2);
  }
  const itemRows = [...configTables.items.values()]
    .filter((r) => r.icon);
  const itemA = itemRows.find((r) => (r.showQuality ?? 0) > 0)
    ?? itemRows[0];
  const itemB = itemRows.find((r) => r.id !== itemA.id)
    ?? itemRows[0];
  const numKeys = [...configTables.numericalIcons.entries()]
    .filter(([, r]) => r.icon).map(([k]) => k);
  const att = (type, wItemId, btCount, extra = {}) => ({
    type, item: { wItemId, btCount, wStar: 0, topLine: "",
                  ...extra } });
  const base = Math.floor(new Date(2026, 11, 26, 12).getTime()
    / 1000);
  const store = new MailStore();
  const mails = [
    { id: 1, status: 0, title: "样本未读带附件",
      items: [att(0, itemA.id, 3),
        att(1, numKeys[0], 150000, { wStar: 2, topLine: "极品" })] },
    { id: 2, status: 1, title: "样本已读无附件", items: [] },
    { id: 3, status: 2, title: "样本已领带附件",
      items: [att(0, itemB.id, 1)] },
    { id: 4, status: 0, title: "样本未读无附件", items: [] },
    { id: 5, status: 1, title: "样本已读带附件",
      items: [att(1, numKeys[1] ?? numKeys[0], 7)] },
    { id: 6, status: 2, title: "样本已领无附件", items: [] },
  ];
  mails.forEach((m, i) => store.addDic({
    resource: 0, content: `样本正文${m.id}`,
    time: base - i * 86400, ...m }));
  store.loaded = true;
  mailData = mailSkinData({ store, tables: configTables });
  mailData.sampleConf = { itemA: itemA.id, itemB: itemB.id,
    numKeys: [numKeys[0], numKeys[1] ?? numKeys[0]] };
  effectiveListItemsFor = mailListItemsFor(mailData);
}
if (friendSample) {
  if (!configTables) {
    console.error("friend=sample 需 config.xml"); process.exit(2);
  }
  const scene = [...configTables.sceneRows.values()]
    .find((r) => r.scencename);
  const person = (roleId, nickName, extra = {}) => ({
    roleId, nickName, profession: 1, level: 80, icon: 0,
    sex: 0, color: 0, turn: 0, online: 1, guild: "样本行会",
    time: 0, superLv: 0, ...extra });
  const store = new FriendStore();
  if (friendArg !== "friend=sample-empty") {
    store.friends = [
      person(101, "样本好友甲", { type: 1 }),
      person(102, "样本好友乙", { type: 1, profession: 2,
        sex: 1, level: 75, online: 0, guild: "" }),
      person(103, "样本好友丙", { type: 1, profession: 3,
        level: 84, turn: 5 }),
      person(104, "样本好友丁", { type: 1, level: 60,
        online: 0 }),
    ];
    store.concernList = [
      person(201, "样本关注甲", { type: 3, color: 2 }),
      person(202, "样本关注乙", { type: 3, color: 0,
        online: 0, profession: 2 }),
      person(203, "样本关注丙", { type: 3, color: 3,
        turn: 2, level: 70 }),
    ];
    store.blackList = [
      person(301, "样本黑名单甲", { type: 2 }),
      person(302, "样本黑名单乙", { type: 2, online: 0,
        turn: 1, level: 66 }),
    ];
    store.applications = [
      { roleId: 401, nickName: "样本申请甲", level: 72,
        profession: 2, sex: 1, superLv: 0, type: 6 },
      { roleId: 402, nickName: "样本申请乙", level: 68,
        profession: 3, sex: 0, superLv: 0, type: 6 },
    ];
    store.reportList = [
      { roleId: 501, nickName: "样本仇人甲", time: 0,
        sceneID: scene.sceneid, killType: 0, type: 5 },
      { roleId: 502, nickName: "样本仇人乙", time: 0,
        sceneID: scene.sceneid, killType: 1, type: 5 },
      { roleId: 0, nickName: "样本BOSS", time: 0,
        sceneID: 999999, killType: 0, type: 5 },
    ];
    store.loadedTypes = new Set([1, 2, 3]);
    store.reportLoaded = true;
  }
  const nearList = friendArg === "friend=sample-empty" ? [] : [
    person(601, "样本附近甲", { type: 4 }),
    person(602, "样本附近乙", { type: 4, profession: 3,
      sex: 1, level: 77, guild: "" }),
  ];
  friendData = friendSkinData({ store, nearList,
    tables: configTables, tabIndex: friendTab,
    selectedRoleId: friendTab === 0 ? 103 : null });
  friendData.sampleScene = scene
    ? `${scene.sceneid}/${scene.scencename}` : null;
  effectiveListItemsFor = friendListItemsFor(friendData);
}
if (teamSample) {
  if (!configTables) {
    console.error("team=sample 需 config.xml"); process.exit(2);
  }
  const scene = [...configTables.sceneRows.values()]
    .find((r) => r.scencename);
  const member = (roleId, nickName, extra = {}) => ({
    roleId, nickName, level: 80, turn: 0, profession: 1,
    sex: 0, online: 1, sceneId: scene.sceneid,
    maxHP: 1000, curHP: 800, superLv: 0, ...extra });
  const store = new TeamStore();
  const friendStore = new FriendStore();
  let nearPlayerList = [];
  if (teamArg !== "team=sample-empty") {
    store.members = [
      member(102, "样本队员乙", { profession: 2, level: 75,
        online: 0, sceneId: 999999 }),
      member(101, "样本队长甲", { level: 84, turn: 5 }),
      member(103, "样本队员丙", { profession: 3, level: 70 }),
      member(104, "样本队员丁", { level: 60 }),
    ];
    store.leaderId = 101;
    store.loaded = true;
    store.nearTeams = [
      { roleId: 201, nickName: "样本附近队长甲", level: 82,
        turn: 2, teamNum: 3, guildName: "样本行会" },
      { roleId: 202, nickName: "样本附近队长乙", level: 66,
        turn: 0, teamNum: 1, guildName: "" },
    ];
    store.nearLoaded = true;
    store.autoTeam = 1;
    nearPlayerList = [
      { roleId: 301, nickName: "样本附近甲", profession: 1,
        level: 80, turn: 0, icon: 0, sex: 0,
        guild: "样本行会", superLv: 0, type: "near" },
      { roleId: 302, nickName: "样本附近乙", profession: 3,
        level: 77, turn: 1, icon: 0, sex: 1,
        guild: "", superLv: 0, type: "near" },
    ];
    const person = (roleId, nickName, extra = {}) => ({
      roleId, nickName, profession: 2, level: 81, turn: 0,
      online: 1, guild: "样本行会", type: 1, ...extra });
    friendStore.friends = [
      person(401, "样本在线好友甲"),
      person(402, "样本离线好友", { online: 0, level: 90 }),
      person(403, "样本在线好友乙", { profession: 3,
        level: 72, turn: 1 }),
    ];
  }
  teamData = teamSkinData({ store, nearPlayerList,
    friendStore, tables: configTables, tabIndex: teamTab,
    selectedRoleId: teamTab === 0 ? 103 : null });
  teamData.sampleScene = scene
    ? `${scene.sceneid}/${scene.scencename}` : null;
  effectiveListItemsFor = teamListItemsFor(teamData);
}
if (guildSample) {
  if (!configTables) {
    console.error("guild=sample 需 config.xml"); process.exit(2);
  }
  const store = new GuildStore();
  if (guildArg !== "guild=sample-empty") {
    store.infoLoaded = true;
    store.inGuild = true;
    store.info = {
      guildId: 900, guildName: "样本行会",
      guildLeader: "样本会长", guildNotice: "样本公告",
      guildLevel: 3, memberNum: 42, memberMaxNum: 100,
      guildMoney: 25000, memberDevote: 777, guildJob: 4,
      guildSetIsApprove: 0, guildSetLv: 60 };
    store.members = [
      { roleId: 101, nickName: "样本会长", level: 84, turn: 5,
        job: 1, sex: 0, post: 4, devote: 18000, online: 1,
        loginTime: 0, superLv: 0 },
      { roleId: 102, nickName: "样本成员乙", level: 75, turn: 0,
        job: 2, sex: 1, post: 0, devote: 300, online: 0,
        loginTime: 7200, superLv: 0 },
      { roleId: 103, nickName: "样本长老丙", level: 80, turn: 2,
        job: 3, sex: 0, post: 2, devote: 9000, online: 1,
        loginTime: 0, superLv: 0 },
      { roleId: 104, nickName: "样本精英丁", level: 70, turn: 1,
        job: 1, sex: 1, post: 1, devote: 5000, online: 0,
        loginTime: 172800, superLv: 0 },
    ];
    store.applications = [
      { roleId: 201, roleName: "样本申请甲", level: 72, turn: 1,
        job: 2, sex: 1, superLv: 0 },
      { roleId: 202, roleName: "样本申请乙", level: 68, turn: 0,
        job: 3, sex: 0, superLv: 0 },
    ];
    const guildRow = (guildId, guildName, extra = {}) => ({
      guildName, guildId, guildRankId: guildId - 900,
      guildLeader: "样本会长", guildLevel: 3, guildNumber: 42,
      guildMaxNum: 100, guildDemand: 0, addGuildLevel: 60,
      xuanzhanState: 0, isApply: false, ...extra });
    store.guildList = [
      guildRow(901, "第一行会", { guildLevel: 5,
        guildNumber: 90 }),
      guildRow(900, "样本行会", { xuanzhanState: 1 }),
      guildRow(902, "第三行会", { xuanzhanState: 1,
        guildNumber: 30, guildMaxNum: 80 }),
      guildRow(903, "第四行会", { guildLevel: 2,
        guildNumber: 20, guildMaxNum: 60 }),
      guildRow(904, "第五行会", { guildLevel: 1,
        guildNumber: 10, guildMaxNum: 50 }),
    ];
    store.builds = [{ type: 1, level: 3 }, { type: 2, level: 5 },
      { type: 3, level: 2 }];
    const base = Math.floor(new Date(2026, 11, 26, 12).getTime()
      / 1000);
    store.logs = [
      { logTime: base, logType: 2, name1: "样本成员乙",
        name2: "", par1: 0, par2: 0, index: 1 },
      { logTime: base - 3600, logType: 6, name1: "样本长老丙",
        name2: "", par1: 2, par2: 0, index: 0 },
      { logTime: base - 7200, logType: 12, name1: "样本会长",
        name2: "", par1: 100000, par2: 0, index: 2 },
      { logTime: base - 10800, logType: 99, name1: "未知",
        name2: "", par1: 0, par2: 0, index: 3 },
    ];
    store.redPos = { redType: 1, redIndex: 4, redState: 1 };
  }
  guildData = guildSkinData({ store, tables: configTables,
    tabIndex: guildTab,
    myDevote: guildArg === "guild=sample-empty" ? null : 12345,
    selectedRoleId: guildTab === 2 ? 103 : null });
  effectiveListItemsFor = guildListItemsFor(guildData);
}
if (bagSample) {
  if (!configTables) {
    console.error("bag=sample 需 config.xml"); process.exit(2);
  }
  const store = new BagStore();
  const rows = [...configTables.items.values()];
  const pick = (pred, fallback) =>
    rows.find((r) => r.icon && pred(r)) ?? fallback;
  let picked = null;
  if (bagArg !== "bag=sample-empty") {
    const forceRed = pick((r) => r.forcetips === 1
      && !r.Redpointlimit, rows[0]);
    const useLimit = pick((r) => r.UseLimit, rows[1]);
    const equip = pick((r) => r.packageType === 1
      && (r.showQuality ?? 0) > 0 && r.iseffect
      && r.itemEff && (!r.suggVocation
        || r.suggVocation === 1),
      pick((r) => r.packageType === 1, rows[2]));
    const locked = pick((r) => r.openDaylimit
      && r.id !== equip.id, rows[3]);
    // 真实表无 forcetips=2+Redpointlimit 行 (limit 仅
    // 2 行且 forcetips 非 2): 取 forcetips=2 无 limit,
    // 格橙点显而页签红点不点 (旧两规则不同)
    const forceOrange = pick((r) => r.forcetips === 2
      && !r.Redpointlimit, rows[4]);
    picked = { forceRed: forceRed.id, useLimit: useLimit.id,
      equip: equip.id, locked: locked.id,
      forceOrange: forceOrange.id };
    const item = (wItemId, bagType, extra = {}) => ({
      series: wItemId * 10 + bagType, wItemId, bagType,
      btCount: 1, wStar: 0, topLine: "", ...extra });
    store.loaded = true;
    store.gridNums = [16, 80, 24];
    store.tabs = [
      [item(forceRed.id, 0, { btCount: 1500 }),
       item(useLimit.id, 0)],
      [item(equip.id, 1, { wStar: 3, topLine: "极品" }),
       item(locked.id, 1), item(999999, 1)],
      [item(forceOrange.id, 2)],
    ];
    store.surplusUse = new Map([[useLimit.id, 2]]);
  }
  bagData = bagSkinData({ store, tables: configTables,
    tabIndex: bagTab,
    money: bagArg === "bag=sample-empty" ? null
      : { notBindCoin: 1234567, bindCoin: 500,
          notBindYuanBao: 2500, bindYuanBao: 100000 },
    job: 1, sectionOpenDay: 3, withdrawVisible: false,
    redDotFor: () => true });
  bagData.sampleConf = picked;
  effectiveListItemsFor = bagListItemsFor(bagData);
}
if (warehouseSample) {
  if (!configTables) {
    console.error("warehouse=sample 需 config.xml");
    process.exit(2);
  }
  const store = new WarehouseStore();
  const rows = [...configTables.items.values()];
  const pick = (pred, fallback) =>
    rows.find((r) => r.icon && pred(r)) ?? fallback;
  let picked = null;
  store.loaded = true;
  if (warehouseArg !== "warehouse=sample-empty") {
    const equip = pick((r) => r.packageType === 1
      && (r.showQuality ?? 0) > 0 && r.iseffect
      && r.itemEff && (!r.suggVocation
        || r.suggVocation === 1),
      pick((r) => r.packageType === 1, rows[2]));
    const stack = pick((r) => r.packageType !== 1
      && !r.itemEff && r.id !== equip.id, rows[0]);
    picked = { equip: equip.id, stack: stack.id };
    const item = (wItemId, extra = {}) => ({
      series: wItemId * 10, wItemId, bagType: 1,
      btCount: 1, wStar: 0, topLine: "", ...extra });
    store.pages = [
      [item(equip.id, { wStar: 3, topLine: "极品" }),
       item(stack.id, { btCount: 1500 }),
       item(999999),
       item(stack.id, { series: stack.id * 10 + 1 }),
       item(stack.id, { series: stack.id * 10 + 2 })],
      [], [item(stack.id, { series: stack.id * 10 + 3 })],
    ];
  }
  store.createGezi();
  warehouseData = warehouseSkinData({ store,
    tables: configTables, tabIndex: warehouseTab,
    vipLv: 1, job: 1 });
  warehouseData.sampleConf = picked;
  effectiveListItemsFor = warehouseListItemsFor(warehouseData);
}
if (shopSample) {
  if (!configTables) {
    console.error("shop=sample 需 config.xml");
    process.exit(2);
  }
  const store = new ShopStore();
  store.setConfProviders({
    shopRowFor: (t, tab, id) =>
      configTables.shopRow(t, tab, id) });
  const tagRows = configTables.shopTagRows(1);
  const tabRow = tagRows[Math.min(shopTab,
    tagRows.length - 1)];
  store.loaded = true;
  store.shopType = 1;
  store.shopSmallType = tabRow.Tabshop;
  let picked = null;
  if (shopArg !== "shop=sample-empty") {
    const rows = [...(configTables.shopRows.get(1)
      ?.get(tabRow.Tabshop)?.values() ?? [])]
      .sort((a, b) => a.shopid - b.shopid).slice(0, 6);
    picked = rows.map((r) => r.shopid);
    const sells = [101, 75, 0, 8, 102, 30];
    const limits = [[0, 0], [1, 3], [0, -1], [2, 5],
      [0, 0], [0, 2]];
    store.shopList = rows.map((r, i) => ({
      shopType: 1, shopSmallType: tabRow.Tabshop,
      shopId: r.shopid, buyCountNum: limits[i][0],
      buyLimitNum: limits[i][1], buySell: sells[i],
      isLimit: 0 }));
    store.shopList.push({
      shopType: 1, shopSmallType: tabRow.Tabshop,
      shopId: 999, buyCountNum: 2, buyLimitNum: 5,
      buySell: 0, isLimit: 0 });
  }
  shopData = shopSkinData({ store, tables: configTables,
    shopType: 1,
    tabIndex: shopArg === "shop=sample" ? null : shopTab,
    money: shopArg === "shop=sample-empty" ? null
      : { bindCoin: 1234567, bindYuanBao: 2500,
          notBindYuanBao: 100000, guildDevote: 777,
          activity: 42 } });
  shopData.sampleConf = picked;
  effectiveListItemsFor = shopListItemsFor(shopData);
}
if (roleSample) {
  if (!configTables) {
    console.error("role=sample 需 config.xml");
    process.exit(2);
  }
  const equip = new EquipStore();
  equip.loaded = true;
  let self = null;
  let picked = null;
  if (roleArg !== "role=sample-empty") {
    const props = new Map(Object.entries({
      AP_LEVEL: 80, AP_ACTOR_CIRCLE: 2, AP_JOB: 1,
      AP_SEX: 0, AP_BODY_ID: 1, AP_FACE_ID: 1,
      AP_HP: 12345, AP_MAX_HP: 20000,
      AP_MP: 3000, AP_MAX_MP: 5000,
      AP_PHYSICAL_ATTACK_MIN: 100,
      AP_PHYSICAL_ATTACK_MAX: 200,
      AP_MAGIC_ATTACK_MIN: 10,
      AP_MAGIC_ATTACK_MAX: 20,
      AP_WIZARD_ATTACK_MIN: 5,
      AP_WIZARD_ATTACK_MAX: 15,
      AP_PHYSICAL_DEFENCE_MIN: 50,
      AP_PHYSICAL_DEFENCE_MAX: 80,
      AP_MAGIC_DEFENCE_MIN: 40,
      AP_MAGIC_DEFENCE_MAX: 70,
      AP_LUCK: 5, AP_MAGIC_DOGERATE: 1234,
      AP_CURSE: 7, HP_bonus: 2500,
      AP_EXP_L: 123456, AP_EXP_H: 0,
      AP_NOT_BIND_COIN: 100000, AP_BIND_COIN: 2000,
      AP_NOT_BIND_YUANBAO: 300, AP_BIND_YUANBAO: 4000,
      WAR_CURRENCY: 66, PROP_ACTOR_FLYSHOES: 12,
      AP_PK_VALUE: 3, RESURRECTION_VIP: -1,
      AP_DIMENSION_KEY: 9, OFFICIAL_POSITION: 1,
    }).map(([k, v]) => [PROP[k], v]));
    self = { name: "样本角色", guildName: "样本行会",
      props };
    const byType = (t) => [...configTables.items
      .values()].find((r) => r.type === t);
    const rows = [1, 2, 3, 4, 14].map(byType)
      .filter(Boolean);
    picked = rows.map((r) => r.id);
    equip.equips = rows.map((r, i) => ({
      series: 1000 + i, wItemId: r.id,
      nPos: [1, 2, 3, 4, 14][i],
      btCount: 1, wStar: i === 0 ? 3 : 0,
      topLine: i === 0 ? "极品" : "",
    }));
    equip.equips.push(
      { series: 2000, wItemId: 999999, nPos: 5,
        btCount: 2, wStar: 0, topLine: "" },
      { series: 2001, wItemId: rows[0].id, nPos: 10,
        btCount: 1, wStar: 0, topLine: "" });
  }
  roleData = roleSkinData({ self, equip,
    tables: configTables,
    sectionOpenDay: roleArg === "role=sample-empty"
      ? null : 30,
    serverAlias: roleArg === "role=sample-empty"
      ? null : "样本服" });
  roleData.sampleConf = picked;
  effectiveListItemsFor = roleListItemsFor(roleData);
}
if (titleSample) {
  if (!configTables) {
    console.error("title=sample 需 config.xml");
    process.exit(2);
  }
  const store = new TitleStore();
  let picked = null, wornId = 0;
  const track = titleArg === "title=sample2"
    ? "custom" : "title";
  if (titleArg === "title=sample-empty") {
    store.loaded.title = true;
  } else if (track === "custom") {
    const rows = [];
    for (let id = 1; rows.length < 3 && id < 3000; id++) {
      const r = configTables.titleRow(id, "custom");
      if (r) rows.push(r);
    }
    picked = rows.map((r) => r.id);
    wornId = rows[0].id;
    store.custom = rows.map((r) => (
      { titleId: r.id, timer: 0 }));
    store.loaded.custom = true;
  } else {
    const rows = [];
    for (let id = 1; id < 3000; id++) {
      const r = configTables.titleRow(id, "title");
      if (r) rows.push(r);
    }
    const plain = rows.find((r) => !r.effect
      && r.titleTime === 0);
    const eff = rows.find((r) => r.effect
      && r.titleTime !== 0);
    const other = rows.find((r) => r.id !== plain.id
      && r.id !== eff.id && r.id > eff.id);
    // 真实 id 连续无缺口, 缺行用 999999 置末
    // (中段截断后续由单测覆盖)
    const gap = 999999;
    picked = [plain.id, eff.id, other.id, gap];
    wornId = eff.id;
    store.title = [
      { titleId: plain.id, timer: 0 },
      { titleId: eff.id, timer: 90061 },
      { titleId: gap, timer: 0 },
      { titleId: other.id, timer: 0 },
    ].sort((a, b) => a.titleId - b.titleId);
    store.loaded.title = true;
  }
  titleData = titleSkinData({ store,
    tables: configTables, track, wornId });
  titleData.sampleConf = picked;
  effectiveListItemsFor = titleListItemsFor(titleData);
}
if (strengthenSample) {
  if (!configTables) {
    console.error("strengthen=sample 需 config.xml");
    process.exit(2);
  }
  const store = new StrengthenStore();
  let picked = null;
  if (strengthenArg !== "strengthen=sample-empty") {
    const lvs = [12, 15, 9, 20, 11, 13, 14, 10];
    store.dic[1] = lvs.map((lv, i) => (
      { pos: i + 1, lv }));
    picked = lvs;
  }
  strengthenData = strengthenSkinData({
    store, tables: configTables,
    balanceFor: (type, id) =>
      type === 0 ? 3 : type === 2 ? 25000 : null });
  strengthenData.sampleConf = picked;
  effectiveListItemsFor =
    strengthenListItemsFor(strengthenData);
}
if (fashionSample) {
  if (!configTables) {
    console.error("fashion=sample 需 config.xml");
    process.exit(2);
  }
  const store = new FashionStore();
  let picked = null;
  const type1 = configTables.fashionRowsByType(1);
  if (fashionArg !== "fashion=sample-empty") {
    store.dic.set(type1[0].id,
      { id: type1[0].id, state: 0, lv: 1 });
    store.dic.set(type1[1].id,
      { id: type1[1].id, state: 1, lv: 2 });
    picked = [type1[0].id, type1[1].id];
  }
  store.loaded = true;
  fashionData = fashionSkinData({
    store, tables: configTables,
    tabIndex: fashionTab,
    balanceFor: (type, id) => type === 0
      ? (id === type1[0].consume[0].id ? 1 : 0)
      : null });
  fashionData.sampleConf = picked;
  effectiveListItemsFor =
    fashionListItemsFor(fashionData);
}
if (blessSample) {
  if (!configTables) {
    console.error("bless=sample 需 config.xml");
    process.exit(2);
  }
  const store = new BlessStore();
  store.setConfProviders({
    blessRows: () => configTables.blessConfRows(),
    blessConst: () => configTables.blessConstConfig(),
  });
  const cases = [
    { blessValue: 58, itemCount: 3, circle: 6 },
    { blessValue: 2000, itemCount: 9, circle: 0,
      vipLevel: 0 },
    { blessValue: 99999, itemCount: 9, circle: 6,
      autoOn: true },
  ];
  blessData = blessSkinData({
    store, tables: configTables,
    ...(blessCase >= 0 ? cases[blessCase] : {}) });
  blessData.sampleConf = blessCase >= 0
    ? cases[blessCase] : null;
  effectiveListItemsFor =
    blessListItemsFor(blessData);
}
if (circleSample) {
  if (!configTables) {
    console.error("circle=sample 需 config.xml");
    process.exit(2);
  }
  const cases = [
    { circle: 0, level: 80, sectionOpenDay: 10,
      balances: { "2:2": 200000, "0:851": 5 } },
    { circle: 5, level: 80, sectionOpenDay: 10,
      balances: { "2:2": 100, "0:915": 1, "0:905": 9 } },
    { circle: 18, level: 300, sectionOpenDay: 60,
      balances: {} },
  ];
  const conf = circleCase >= 0 ? cases[circleCase] : null;
  circleData = circleSkinData({
    tables: configTables,
    ...(conf ? { circle: conf.circle, level: conf.level,
      sectionOpenDay: conf.sectionOpenDay,
      balanceFor: (type, id) =>
        conf.balances[`${type}:${id}`] ?? null } : {}) });
  circleData.sampleConf = conf;
  effectiveListItemsFor =
    circleListItemsFor(circleData);
}
if (meridianSample) {
  if (!configTables) {
    console.error("meridian=sample 需 config.xml");
    process.exit(2);
  }
  const cases = [
    { level: 9, circle: 6, sectionOpenDay: 10,
      balances: { "0:1015": 10 } },
    { level: 0, circle: 3, sectionOpenDay: 3,
      balances: { "0:1015": 1 } },
    { level: 100, circle: 7, sectionOpenDay: 10,
      balances: {} },
  ];
  const conf = meridianCase >= 0
    ? cases[meridianCase] : null;
  meridianData = meridianSkinData({
    tables: configTables,
    ...(conf ? { level: conf.level,
      circle: conf.circle,
      sectionOpenDay: conf.sectionOpenDay,
      balanceFor: (type, id) =>
        conf.balances[`${type}:${id}`] ?? null } : {}) });
  meridianData.sampleConf = conf;
  effectiveListItemsFor =
    meridianListItemsFor(meridianData);
}
if (skillSample) {
  if (!configTables) {
    console.error("skill=sample 需 config.xml");
    process.exit(2);
  }
  const cases = [
    { type: 0, job: 1, level: 84, circle: 5,
      meridians: 20, bindCoin: 1000000000,
      itemCount: 9999,
      learned: [{ skillId: 2, level: 2 },
        { skillId: 3, level: 3 },
        { skillId: 6, level: 1 }],
      keys: { 3: 6 } },
    { type: 1, job: 1, level: 84, circle: 5,
      meridians: 20, bindCoin: 1000000000,
      itemCount: 9999,
      learned: [{ skillId: 55, level: 1 }],
      keys: {} },
    { type: 0, job: 1, level: 10, circle: 0,
      meridians: 0, bindCoin: 0, itemCount: 0,
      learned: [], keys: {} },
  ];
  const conf = skillCase >= 0
    ? cases[skillCase] : null;
  skillData = skillSkinData({
    tables: configTables,
    ...(conf ? { type: conf.type, job: conf.job,
      level: conf.level, circle: conf.circle,
      meridians: conf.meridians,
      bindCoin: conf.bindCoin,
      itemCountFor: () => conf.itemCount,
      learned: conf.learned,
      skillKeyFor: (id) => conf.keys[id] ?? -1,
      checkOpen: (cond) => !cond ? true
        : (cond.zsLevel == null
            || conf.circle >= cond.zsLevel)
          && (cond.ngLevel == null
            || conf.meridians >= cond.ngLevel) }
      : {}) });
  skillData.sampleConf = conf;
  effectiveListItemsFor =
    skillListItemsFor(skillData);
}
if (ghostSample) {
  if (!configTables) {
    console.error("ghost=sample 需 config.xml");
    process.exit(2);
  }
  const conf = ghostCase >= 0
    ? { tabIndex: ghostCase } : null;
  let store = null;
  if (conf) {
    store = new GhostStore();
    store.setConfProviders({
      bodyRow: (pos, lv) =>
        configTables.ghostBodyRow(pos, lv),
      bodyPosList: () => configTables.ghostPosList(),
      levelRow: (kind, lv) =>
        configTables.ghostLevelRow(kind, lv),
      constConfig: () =>
        configTables.ghostConstConfig(),
      replaceConfig: () =>
        configTables.ghostReplaceConfig(),
    });
    store.ghostInfo = {
      1: { nLv: 3, nBless: 12345 },
      2: { nLv: 5, nBless: 5000 },
      5: { nLv: 10, nBless: 0 } };
    store.loaded = true;
  }
  ghostData = ghostSkinData({
    ...(conf ? { store, tables: configTables,
      tabIndex: conf.tabIndex, circle: 5,
      itemCount: 3, sectionOpenDay: 10,
      balanceFor: (type) => type === 0 ? 3 : 50 }
      : {}) });
  ghostData.sampleConf = conf;
  effectiveListItemsFor =
    ghostListItemsFor(ghostData);
}
if (soulSample) {
  if (!configTables) {
    console.error("soldiersoul=sample 需 config.xml");
    process.exit(2);
  }
  const conf = soulCase >= 0
    ? { tabIndex: soulCase,
        weaponIndex: soulCase <= 1 ? 3 : 0 }
    : null;
  let store = null;
  if (conf) {
    store = new SoldierSoulStore();
    store.loaded = true;
    const rows = [
      [1, 2, 6, 10, "5,100|11,20|47,500",
       "5,120|11,20|29,300"],
      [2, 0, 0, 0, "", ""],
      [3, 20, 12, 50, "5,999", "5,999"],
      [4, 3, 2, 15, "79,50", ""],
    ];
    for (const [id, o, st, lv, top, refine]
        of rows)
      store.dic.set(id, { soulID: id,
        soulOrder: o, soulStar: st, soulLv: lv,
        soulTopLine: top, soulRefine: refine });
  }
  soulData = soldierSoulSkinData({
    ...(conf ? { store, tables: configTables,
      tabIndex: conf.tabIndex,
      weaponIndex: conf.weaponIndex,
      circle: 5, level: 80, sectionOpenDay: 10,
      balanceFor: (type, id) => type === 0
        ? (id === 1062 ? 0 : 5) : 50,
      checkedReplaceIdx: [1] } : {}) });
  soulData.sampleConf = conf;
  effectiveListItemsFor =
    soldierSoulListItemsFor(soulData);
}
if (taskSample) {
  if (!configTables) {
    console.error("task=sample 需 config.xml");
    process.exit(2);
  }
  const conf = taskCase >= 0
    ? { tabIndex: taskCase } : null;
  let store = null;
  if (conf) {
    store = new TaskStore();
    for (const r of [
      { taskID: 1, taskState: 101, taskLimit: 0,
        taskValue: 0, flyshoes: 0 },
      { taskID: 3, taskState: 303, taskLimit: 4,
        taskValue: 2, flyshoes: 0 },
      { taskID: 4, taskState: 402, taskLimit: 25,
        taskValue: 8, flyshoes: 0 },
      { taskID: 10, taskState: 1001, taskLimit: 8,
        taskValue: 3, flyshoes: 0 },
      { taskID: 13, taskState: 1302, taskLimit: 1,
        taskValue: 0, flyshoes: 0 },
      { taskID: 501, taskState: 50102, taskLimit: 1,
        taskValue: 1, flyshoes: 0 },
    ]) store.byId.set(r.taskID, r);
    store.loaded = true;
  }
  taskData = taskSkinData({
    ...(conf ? { store, tables: configTables,
      tabIndex: conf.tabIndex, level: 90,
      exp: 1000,
      balanceFor: (type, id) =>
        type === 0 && id === 851 ? 3 : 200000,
      checkOpen: (limit) =>
        (limit?.level ?? 0) <= 90,
      teamMembers: [
        { roleId: 11, nickName: "队长甲",
          level: 90, turn: 2, profession: 1,
          online: 1, curHP: 500, maxHP: 1000 },
        { roleId: 12, nickName: "队员乙",
          level: 75, turn: 0, profession: 2,
          online: 0, curHP: 0, maxHP: 800 }],
      teamLeaderId: 11, teamState: 1 } : {}) });
  taskData.sampleConf = conf;
  effectiveListItemsFor =
    taskListItemsFor(taskData);
}
if (settingSample) {
  if (!configTables) {
    console.error("setting=sample 需 config.xml");
    process.exit(2);
  }
  const conf = settingCase >= 0
    ? { tabIndex: settingCase } : null;
  let store = null;
  if (conf) {
    store = new SettingStore();
    store.setConfProviders({
      itemSettingRows: () =>
        configTables.itemSettingRows(),
      recyclingSettingRows: () =>
        configTables.recyclingSettingRows(),
      itemView: (id) => configTables.itemView(id),
    });
    const bits = (...keys) => keys.reduce(
      (a, k) => a | (1 << (k - 1)), 0);
    const w = new Writer()
      // 基础 i32: 人物/称号/推荐/任务/技能1/
      // 反击/宠物
      .i32(bits(1, 3, 5, 7, 8, 12, 13))
      // 系统 i16: 音效/高画质/1.25倍
      .i16(bits(1, 3, 7))
      // 药品 i16: 百分比/普通红/瞬回红/疗伤
      .i16(bits(1, 3, 5, 7))
      .i8(70).i8(0).i8(40).i8(0).i8(55)
      .i32(500).i32(1000).i32(300).i32(300)
      .i32(200).i32(5000).i32(100).i32(5000)
      .i32(800).i32(300)
      // 保护: Hp1 300/存58(修正)/Hp2 200/存55
      .i32(300).i32(58).i32(200).i32(55)
      .i16(bits(1))
      // 挂机 i16: 满血/捡取/火符/召唤/治愈/
      // 噬血/雷霆道 + skillID/pet/hpLess/skill
      .i16(bits(1, 3, 4, 5, 6, 7, 14))
      .i8(0).i8(0).i8(50).i8(0)
      // 回收 4xi32: optionid 1/3/37 置位
      .i32(bits(1, 3)).i32(bits(5)).i32(0).i32(0)
      // 物品: count i8 + 位数组 (全选标记位+
      // 前若干行拾取/标红交替)
      .i8(46);
    for (let i = 0; i < 46; i++)
      w.i32(i === 0 ? 0b1010 : 0x55555555);
    store.apply(17, 3, new Reader(w.bytes()),
      { isMobile: false, circle: 2 });
  }
  settingData = settingSkinData({
    ...(conf ? { store, tables: configTables,
      tabIndex: conf.tabIndex, job: 3,
      hasSkill: (id) => id === 28 || id === 33,
      isMobile: false, sectionOpenDay: 10,
      itemType: 0, vipLv: 1,
      checkOpen: (limit) =>
        (limit?.openDay ?? 0) <= 10,
      recoverState: 1 } : {}) });
  settingData.sampleConf = conf;
  effectiveListItemsFor =
    settingListItemsFor(settingData);
}
if (chatSample) {
  let store = null;
  if (chatCase >= 0) {
    store = new ChatStore();
    for (const e of [
      { channel: 4, senderName: "甲", level: 80,
        message: "世界喊话", playerId: 1n, isGoods: 0 },
      { channel: 1, senderName: "乙", level: 70,
        message: "附近说话", playerId: 2n, isGoods: 0 },
      { channel: 2, senderName: "丙", level: 60,
        message: "行会集合", playerId: 3n, isGoods: 0 },
      { channel: 3, senderName: "丁", level: 50,
        message: "队伍出发", playerId: 4n, isGoods: 0 },
      { channel: 0, senderName: "戊", level: 90,
        message: "私聊你好", playerId: 5n, isGoods: 0 },
      { channel: 0, senderName: "/戊", level: 0,
        message: "回你", playerId: 0n, isGoods: 0,
        isMe: true },
      { channel: 5, senderName: "", level: 0,
        message: "系统提示", playerId: 0n, isGoods: 0 },
      { channel: 8, senderName: "", level: 0,
        message: "您获得了：金币", playerId: 0n,
        isGoods: 0 },
      { channel: 4, senderName: "甲", level: 80,
        message: "E:}{;chat_bqb_7", playerId: 1n,
        isGoods: 0 },
      { channel: 6, senderName: "", level: 0,
        message: "系统公告", playerId: 0n, isGoods: 0 },
    ]) store.addMessage(e);
  }
  chatData = chatSkinData(chatCase === 7
    ? { store, view: "main" }
    : chatCase >= 0
      ? { store, tabIndex: chatCase,
          privateName: "戊" }
      : {});
  effectiveListItemsFor = chatListItemsFor(chatData);
}
if (bossSample) {
  if (!configTables) {
    console.error("boss=sample 需 config.xml");
    process.exit(2);
  }
  let store = null;
  const nowMs = Date.now();
  if (bossCase >= 0) {
    store = new BossStore();
    store.setConfProviders({
      bossRow: (serial) =>
        configTables.bossRow(serial),
      bossRows: () => configTables.bossConfRows(),
      shenZhuang: () =>
        configTables.shenZhuangConfig(),
    });
    for (const row of configTables.bossConfRows()) {
      store.bossList[row.Serial] = {
        mold: row.mold,
        bossVo: {
          serial: row.Serial,
          refreshTime: row.Serial % 3 === 0
            ? nowMs - 3600000
            : nowMs + row.Serial * 3600000,
          deliveryTime: [3, 0, -1][row.Serial % 3],
          hpMaxCount: 10000,
          hpCurrent: (row.Serial % 10) * 1000,
        },
      };
    }
  }
  bossData = bossCase >= 0
    ? bossSkinData({ store, tables: configTables,
        tabIndex: bossCase,
        level: bossCase === 5 ? 999 : 80,
        reborn: 3, nowMs, sectionOpenDay: 10 })
    : bossSkinData({ tables: configTables });
  effectiveListItemsFor = bossListItemsFor(bossData);
}
if (dealsSample) {
  if (!configTables) {
    console.error("privatedeals=sample 需 config.xml");
    process.exit(2);
  }
  let store = null;
  if (dealsCase >= 0) {
    const itemRows = [...configTables.items.values()]
      .filter((r) => r.icon);
    const itemA = itemRows.find(
      (r) => (r.showQuality ?? 0) > 0 && r.iseffect)
      ?? itemRows.find(
        (r) => (r.showQuality ?? 0) > 0)
      ?? itemRows[0];
    const itemB = itemRows.find(
      (r) => r.id !== itemA.id) ?? itemRows[0];
    store = new PrivateDealsStore();
    store.loaded = true;
    store.invites.set(7, { InitiateId: 7,
      InitiateName: "样本乙",
      time: Date.now() + 30000 });
    store.isDeals = dealsCase === 0;
    store.otherInfo = { playerInitiateID: 7,
      playerName: "样本乙", playerLevel: 80,
      playerZsLevel: 3 };
    store.myItems[0] = { wItemId: itemA.id,
      btCount: 1, wStar: 2, topLine: "极品" };
    store.myItems[1] = { wItemId: 999999,
      btCount: 3, wStar: 0, topLine: "" };
    store.otherItems[0] = { wItemId: itemB.id,
      btCount: 150000, wStar: 0, topLine: "" };
    store.otherItems[1] = { wItemId: 0,
      btCount: 1, wStar: 0, topLine: "" };
    store.myMoney = { 1: 1234567, 4: 600 };
    store.otherMoney = { 1: -5, 4: 0 };
    store.isLock = dealsCase === 0;
    store.isOtherLock = dealsCase === 0;
    store.sampleConf = { itemA: itemA.id,
      itemB: itemB.id };
  }
  dealsData = privateDealsSkinData({
    store, tables: configTables,
    view: dealsCase === 1 ? "agree" : "win",
    selfInfo: { name: "样本甲", circle: 2,
      level: 75 },
    sendName: dealsCase === 2 ? "样本乙" : "",
  });
  dealsData.sampleConf = store?.sampleConf ?? null;
  effectiveListItemsFor =
    privateDealsListItemsFor(dealsData);
}
if (rolePetSample) {
  if (!configTables) {
    console.error("rolepet=sample 需 config.xml");
    process.exit(2);
  }
  const rows = configTables.lootPetRows() ?? [];
  const nowMs = Date.now();
  const remainMs = (2 * 86400 + 3 * 3600
    + 4 * 60 + 30) * 1000;
  let store = null, otherPeiInfo = null;
  if (rolePetCase >= 0 && rows.length) {
    store = new PetSettingStore();
    store.loaded = true;
    store.listLoaded = true;
    // 首宠激活 (条目 id=代表行 id),
    // 三宠过期, 次宠无条目未激活
    store.peiTypeList[rows[0].type] = {
      id: rows[0].id, type: rows[0].type,
      time: nowMs + remainMs };
    if (rows[2]) store.peiTypeList[rows[2].type] = {
      id: rows[2].id, type: rows[2].type,
      time: nowMs - 1000 };
    if (rolePetCase === 3)
      otherPeiInfo = { [rows[0].id]: {
        id: rows[0].id, type: rows[0].type,
        time: nowMs + remainMs } };
  }
  rolePetData = rolePetSkinData({
    store,
    // -empty 空配置验皮肤默认+计数
    tables: rolePetCase < 0
      ? { lootPetRows: () => null }
      : configTables,
    view: rolePetCase === 3 ? "other" : "self",
    selectedIndex: rolePetCase === 1 ? 1
      : rolePetCase === 2 ? 2 : 0,
    serverTimeMs: nowMs,
    pickUpPet: rows[0]?.id ?? null,
    otherPeiInfo,
  });
  rolePetData.sampleConf = {
    rows: rows.map((r) => `${r.type}/${r.id}`) };
  effectiveListItemsFor =
    rolePetListItemsFor(rolePetData);
}
if (ruleSample) {
  if (!configTables) {
    console.error("rule=sample 需 config.xml");
    process.exit(2);
  }
  ruleData = ruleCase < 0
    ? ruleSkinData({ tables: configTables })
    : ruleCase === 1
      ? ruleSkinData({ tables: configTables,
          desc: "样本规则|C:0xda1e00&T:红字段|尾" })
      : ruleSkinData({ tables: configTables,
          id: ruleCase === 2 ? 999 : 1 });
  ruleData.sampleConf = {
    ruleIds: configTables.ruleIds()?.length
      ?? null };
  effectiveListItemsFor =
    ruleListItemsFor(ruleData);
}
if (fuliSample) {
  if (!configTables) {
    console.error("fuli4366=sample 需 config.xml");
    process.exit(2);
  }
  const giftAll = { isWxGift: 0,
    isPhoneGift: 0, isCardGift: 0,
    loginDayNum: 3, isLoginGift: 0,
    isMicro: 0 };
  let tables = configTables;
  let synthetic = false;
  if (fuliCase === 1) {
    // 真实两表为空对象, 合成配置行
    // (物品 id 取真实 StdItems 首行)
    // 验物品/登录项展开与赋值路径
    synthetic = true;
    const itemId = [...configTables.items
      .keys()][0];
    tables = {
      itemView: (id) =>
        configTables.itemView(id),
      costNameIcon: (t, id) =>
        configTables.costNameIcon(t, id),
      platform4366Rewards: () => ({
        reward1: [{ type: 0, id: itemId,
          count: 5 }],
        reward2: [{ type: 0, id: itemId,
          count: 1 },
          { type: 4, id: 0, count: 100 }],
        reward3: [{ type: 4, id: 0,
          count: 50 }],
        reward4: null, rewardClient: null }),
      login4366Rows: () => [
        { day: 1, reward: [{ type: 0,
          id: itemId, count: 3 }] },
        { day: 3, reward: [{ type: 4,
          id: 0, count: 50 }] },
        { day: 7, reward: [] }],
    };
  }
  fuliData = fuliCase < 0
    ? fuli4366SkinData({ tables })
    : fuli4366SkinData({
        gift: fuliCase === 2
          ? { isWxGift: 1, isPhoneGift: 1,
              isCardGift: 1, loginDayNum: 30,
              isLoginGift: 127, isMicro: 1 }
          : giftAll,
        tables,
        curIndex: fuliCase === 1 ? 3
          : fuliCase === 2 ? 1 : 0,
        userInfo: { isBingPhone: 1,
          isBingcard: fuliCase === 2 ? 1 : 0 },
      });
  fuliData.sampleConf = {
    synthetic,
    platform: configTables
      .platform4366Rewards(),
    loginRows: configTables
      .login4366Rows()?.length ?? null };
  effectiveListItemsFor =
    fuli4366ListItemsFor(fuliData);
}
if (tradeSample) {
  if (!configTables) {
    console.error("tradeline=sample 需 config.xml");
    process.exit(2);
  }
  const nowMs = 1000000;
  const tradeIds = [...configTables.items
    .values()].filter((r) => r.trade)
    .slice(0, 3).map((r) => r.id);
  const mk = (id, over = {}) => ({
    wItemId: id, btCount: 2, wStar: 1,
    topLine: "", index: 11, itemPrice: 500,
    itemState: 1,
    itemTimeMs: nowMs + 3661000, ...over });
  const store = {
    loaded: true, buyLoaded: true,
    sellingLoaded: true, receiveLoaded: true,
    itemInfo: [[mk(tradeIds[0]),
      mk(tradeIds[1], { index: 12,
        itemPrice: 60,
        itemTimeMs: nowMs - 1000 })]],
    selling: [mk(tradeIds[0], { index: 21 }),
      mk(tradeIds[1], { index: 22 })],
    receive: [mk(tradeIds[0], { index: 31,
        itemState: 3, itemPrice: 700 }),
      mk(tradeIds[1], { index: 32,
        itemState: 1 }),
      mk(tradeIds[2], { index: 33,
        itemState: 2 })],
    getMoney: 700, isRed: true,
    receiveRed() { return 1; },
  };
  tradeData = tradeCase < 0
    ? tradeLineSkinData({
        tables: configTables, nowMs })
    : tradeLineSkinData({
        store, tables: configTables,
        tabIndex: tradeCase, nowMs,
        notBindYuanBao: 12345, job: 1,
        sellItem: tradeCase === 1
          ? mk(tradeIds[0]) : null,
        priceText: tradeCase === 1
          ? "888" : "",
      });
  tradeData.sampleConf = {
    tabs: configTables.tradeLineTabs()
      ?.length ?? null,
    tax: configTables.taxConfig()?.tax
      ?? null,
    cost: configTables.taxConfig()?.cost
      ?? null,
    editionButton: configTables
      .editionConfig()?.Button ?? null };
  effectiveListItemsFor =
    tradeLineListItemsFor(tradeData);
}
if (fubenSample) {
  if (!configTables) {
    console.error("fuben=sample 需 config.xml");
    process.exit(2);
  }
  const nowMs = 1000000;
  const rankRows = [
    { playerId: 11, score: 900, name: "样本甲" },
    { playerId: 12, score: 800, name: "样本乙" },
    { playerId: 13, score: 700, name: "样本丙" },
    { playerId: 14, score: 600, name: "样本丁" },
  ];
  const actBase = {
    nextAward: 2, rankRows,
    myRankParam: [120, 5],
    shabakBoxScore: null,
    jingjiDeadlineMs: nowMs + 125000,
    zhenyingDeadlineMs: nowMs + 65000,
    worldBossDeadlineMs: nowMs + 30000,
    towerLoaded: false, towerMonsterNum: 0,
    escapeRoleNum: 3, escapeRoleInfo: [12],
    getActivityInfo: () => null,
  };
  const fubenStore = {
    fubenID: 3,
    timeRemaining: nowMs + 3661000,
    wave: { curWave: 2, allWave: 5,
            surplusMonNum: 7 },
  };
  const cases = [
    { currentActId: 4 },
    { currentActId: 1 },
    { currentActId: 38,
      myRankParam: [320, 2] },
    { currentActId: 24 },
    { currentActId: 0, shabakBoxScore: 200,
      getActivityInfo: (id) => id === 26
        ? { id: 26, redDot: 1 } : null },
  ];
  fubenData = fubenCase < 0
    ? fubenSkinData({ tables: configTables,
        nowMs })
    : fubenSkinData({
        fuben: fubenStore,
        activity: { ...actBase,
          ...cases[fubenCase] },
        tables: configTables, nowMs,
        isCrossServer: fubenCase === 4,
      });
  fubenData.sampleConf = {
    types: [4, 1, 38, 24, 26].map((id) =>
      configTables.activityConf(id)
        ?.ActivityType ?? null),
    phase3: configTables
      .activityConfigById(4)
      ?.phaseAward?.[2]?.value ?? null,
    phase21: configTables
      .activityConfigById(26)
      ?.phaseAward?.[2]?.value ?? null,
    standard: configTables
      .activityDetailRow(38)
      ?.Standardscore ?? null };
  effectiveListItemsFor =
    fubenListItemsFor(fubenData);
}
if (copiesSample) {
  if (!configTables) {
    console.error(
      "activitycopies=sample 需 config.xml");
    process.exit(2);
  }
  const infos = copiesCase === 0 ? {
    5: { id: 5, redDot: 1,
      info: { times: 2 } },
    7: { id: 7, redDot: 1, info: null },
  } : {};
  copiesData = copiesCase < 0
    ? activityCopiesSkinData({})
    : activityCopiesSkinData({
        activity: {
          getActivityInfo: (id) =>
            infos[id] ?? null },
        tables: configTables,
        player: {
          level: copiesCase === 1 ? 10 : 80,
          circle: 3,
          openDay: copiesCase === 2 ? 0 : 10,
          vip: 0, office: 0,
          ghostLevel: 0, meridian: 0 },
        serverTimeMs: new Date(2026, 11, 28,
          10, 0, 0).getTime(),
        openActID: copiesCase === 1 ? 11
          : copiesCase === 2 ? 35 : 0,
      });
  copiesData.sampleConf = {
    tabRows: configTables
      .activityCopiesTabs()?.length ?? null,
    notice7: configTables
      .activityNoticeRow(7)
      ?.TimeDetail?.length ?? null,
    detail7Rewards: configTables
      .activityConfigById(7)
      ?.rewards?.length ?? null,
    detail9Btn: configTables
      .activityConfigById(9)
      ?.rewardBtn ?? null };
  effectiveListItemsFor =
    activityCopiesListItemsFor(copiesData);
}
if (worshipSample) {
  if (!configTables) {
    console.error(
      "worship=sample 需 config.xml");
    process.exit(2);
  }
  worshipData = worshipCase < 0
    ? worshipSkinData({})
    : worshipSkinData({
        tables: configTables,
        activity: worshipCase === 2 ? null : {
          getActivityInfo: (id) => id === 5
            ? { id, info: { times: 2 } }
            : null },
        rankList: worshipCase === 2 ? null : {
          type: 4, list: [
            { sexjob: "1", name: "样本甲",
              otherInfo: { equips: [] } },
            { sexjob: "1003", name: "样本乙" },
            { sexjob: "2", name: "样本丙" },
          ] },
        gameMode: worshipCase === 1 ? 1 : 0,
      });
  worshipData.sampleConf = {
    rows: [1, 2, 3, 4, 5, 6].map((id) =>
      configTables.worshipMainRow(id)?.name
      ?? null),
    backgrounds: [1, 6].map((id) =>
      configTables.worshipMainRow(id)
        ?.background ?? null) };
  effectiveListItemsFor =
    worshipListItemsFor(worshipData);
}
if (rankSample) {
  if (!configTables) {
    console.error(
      "rank=sample 需 config.xml");
    process.exit(2);
  }
  const mkRows = (n, vip) =>
    Array.from({ length: n }, (_, i) => ({
      isSelected: 0, rank: i + 1,
      playerId: 2000 + i,
      level: 90 - i, name: `样本${i + 1}`,
      circle: i === 0 ? 7 : 0, superPL: 0,
      sexjob: "1", guildName: "样本行会",
      vipLv: vip && i === 0
        ? String(1 << 9)
        : vip && i === 1
          ? String(1 << 3) : "0",
    }));
  const rankBtn = rankCase === 1 ? 2
    : rankCase === 2 ? 0 : 1;
  const rankGameMode = rankCase === 1
    ? 1 : 0;
  rankData = rankCase < 0
    ? rankSkinData({})
    : rankSkinData({
        tables: configTables,
        entry: {
          list: mkRows(12, rankCase === 2),
          myData: { rank: 3, value: 88 } },
        btnIndex: rankBtn,
        gameMode: rankGameMode,
        pfID: 10001, level: 80,
        guildName: "样本行会",
        sectionOpenDay: 10,
      });
  rankData.sampleConf = {
    conf: configTables.rankConf(),
    title11: configTables
      .rankTitleRow(1, 1)?.pictips ?? null,
    title51: configTables
      .rankTitleRow(5, 1)?.pictips ?? null,
    titleRows: [1, 2, 3, 5, 6, 7].map(
      (t) => Array.from({ length: 10 },
        (_, i) => configTables
          .rankTitleRow(t, i + 1))
        .filter(Boolean).length),
    vipMaxLv: configTables.rankVipMaxLv(),
    typeForBtn: rankTypeForBtn(
      rankBtn, rankGameMode) };
  effectiveListItemsFor =
    rankListItemsFor(rankData);
}
if (flySample) {
  if (!configTables) {
    console.error(
      "flyshoes=sample 需 config.xml");
    process.exit(2);
  }
  flyData = flyCase < 0
    ? flyShoesSkinData({})
    : flyShoesSkinData({
        tables: configTables,
        selectedId: flyCase === 1 ? 6
          : flyCase === 2 ? 4 : 1,
        selectedFlyId: flyCase === 0
          ? 3 : null,
        level: flyCase === 1 ? 80
          : flyCase === 2 ? 1 : 10,
        circle: flyCase === 1 ? 2 : 0,
        sectionOpenDay: flyCase === 1
          ? 30 : 1,
        flyshoesCount: 7,
      });
  const rows = configTables.flyTableRows();
  flyData.sampleConf = {
    tabs: rows.filter((r) => !r.hidden)
      .map((r) => r.id + ":" + r.name),
    hidden: rows.filter((r) => r.hidden)
      .map((r) => r.id),
    confMissing:
      configTables.flyConfMissing() };
  effectiveListItemsFor =
    flyShoesListItemsFor(flyData);
}
if (vipSample) {
  if (!configTables) {
    console.error(
      "vip=sample 需 config.xml");
    process.exit(2);
  }
  vipData = vipCase < 0
    ? vipSkinData({})
    : vipSkinData({
        tables: configTables,
        vipState: 0,
        tab: vipCase === 1 ? "tq"
          : "welfare",
        sectionOpenDay: 10,
        balanceFor: (type, id) =>
          type === 0 && id === 1242
            ? 1 : null,
      });
  vipData.sampleConf = {
    vipRows: (configTables
      .vipConfigRows() ?? [])
      .map((r) => r.superRightLV + ":"
        + r.name + ":idx" + r.idx),
    privilegeRows: configTables
      .privilegeLevelRows()?.length
      ?? null,
    confMissing:
      configTables.vipConfMissing() };
  effectiveListItemsFor =
    vipListItemsFor(vipData);
}
if (cumulSample) {
  if (!configTables) {
    console.error(
      "cumulativeonline=sample 需 config.xml");
    process.exit(2);
  }
  const cumulState = cumulCase === 1
    ? { time: 7300, day: 2, received: 1,
        time2: 0 }
    : cumulCase === 2
      ? { time: 12000, day: 2,
          received: 0b1111111 | (1 << 9),
          time2: 0 }
      : { time: 1900, day: 1, received: 1,
          time2: 0 };
  cumulData = cumulCase < 0
    ? cumulativeOnlineSkinData({})
    : cumulativeOnlineSkinData({
        tables: configTables,
        state: cumulState, nowMs: 0 });
  cumulData.sampleConf = {
    type1: (configTables
      .cumulativeOnlineRows(1) ?? [])
      .map((r) => r.id + ":"
        + r.onlineTimes + ":"
        + r.LimitTxt),
    type2: (configTables
      .cumulativeOnlineRows(2) ?? [])
      .map((r) => r.id + ":"
        + r.onlineTimes + ":"
        + r.LimitTxt),
    confMissing: configTables
      .cumulativeOnlineConfMissing() };
  effectiveListItemsFor =
    cumulativeOnlineListItemsFor(cumulData);
}
if (donationSample) {
  if (!configTables) {
    console.error(
      "donationrank=sample 需 config.xml");
    process.exit(2);
  }
  const donationInfo = donationCase === 2
    ? { info: { myDonaTion: 0,
        myRanking: 0, item: [] } }
    : { info: { myDonaTion: 5000,
        myRanking: 2, item: [
          { actorid: 101, value: 22900,
            name: "样本甲", idx: 1 },
          { actorid: 102, value: 5000,
            name: "样本乙", idx: 2 },
          { actorid: 103, value: 1000,
            name: "样本丙", idx: 3 }] } };
  donationData = donationCase < 0
    ? donationRankSkinData({
        tables: configTables })
    : donationRankSkinData({
        tables: configTables,
        info: donationInfo,
        tabIndex: donationCase === 0 ? 0 : 1,
        donateOpen: donationCase === 2,
        curInputNum:
          donationCase === 2 ? 200 : 0 });
  const dconf = configTables
    .donationRankConf(20);
  donationData.sampleConf = {
    name: dconf?.name ?? null,
    minValue: dconf?.minValue ?? null,
    ruleID: dconf?.ruleID ?? null,
    rewards: (dconf?.rewards ?? [])
      .map((r) => r.reward),
    confMissing: configTables
      .donationConfMissing(20) };
  effectiveListItemsFor =
    donationRankListItemsFor(donationData);
}
if (firstChargeSample) {
  if (!configTables) {
    console.error(
      "firstcharge=sample 需 config.xml");
    process.exit(2);
  }
  const fcInfo = firstChargeCase === 1
    ? { info: { sum: 10, state: 0b111 },
        redDot: 0 }
    : firstChargeCase === 2
    ? { info: { sum: 0, state: 0 },
        redDot: 0 }
    : { info: { sum: 10, state: 0 },
        redDot: 0b010 };
  firstChargeData = firstChargeCase < 0
    ? firstChargeSkinData({
        tables: configTables, job: 1,
        info: null })
    : firstChargeSkinData({
        tables: configTables, job: 1,
        info: fcInfo });
  const fcConf = configTables
    .firstChargeConf();
  firstChargeData.sampleConf = {
    jobs: fcConf ? Object.keys(fcConf) : null,
    desc: fcConf?.[1]?.[1]?.Description
      ?? null,
    counts: fcConf
      ? [1, 2, 3].map((d) =>
          fcConf[1]?.[d]?.Count ?? null)
      : null,
    confMissing: configTables
      .firstChargeConfMissing() };
  effectiveListItemsFor =
    firstChargeListItemsFor(firstChargeData);
}
if (secondChargeSample) {
  if (!configTables) {
    console.error(
      "secondcharge=sample 需 config.xml");
    process.exit(2);
  }
  const scInfo = secondChargeCase === 1
    ? { info: { sum: 2, state: 0b001 },
        redDot: 0 }
    : secondChargeCase === 2
    ? { info: { sum: 1, state: 0 },
        redDot: 0 }
    : { info: { sum: 2, state: 0 },
        redDot: 1 };
  secondChargeData = secondChargeCase < 0
    ? secondChargeSkinData({
        tables: configTables, job: 1,
        info: null })
    : secondChargeSkinData({
        tables: configTables, job: 1,
        info: scInfo });
  const scConf = configTables
    .secondChargeConf();
  secondChargeData.sampleConf = {
    jobs: scConf ? Object.keys(scConf) : null,
    desc: scConf?.[1]?.[1]?.Description
      ?? null,
    name: scConf?.[1]?.[1]?.name ?? null,
    count: scConf?.[1]?.[1]?.Count ?? null,
    confMissing: configTables
      .secondChargeConfMissing() };
  effectiveListItemsFor =
    secondChargeListItemsFor(secondChargeData);
}
if (onlineRewardsSample) {
  if (!configTables) {
    console.error(
      "onlinerewards=sample 需 config.xml");
    process.exit(2);
  }
  const orNow = 1700000000;
  const mk = (index, onlineSec) => ({
    info: { index,
      time: onlineSec - orNow,
      timeRaw: onlineSec },
    endTime: orNow + 90061, redDot: 0 });
  const orInfo = onlineRewardsCase === 1
    ? mk(1, 1800)
    : onlineRewardsCase === 2
    ? mk(7, 9999)
    : mk(1, 900);
  onlineRewardsData = onlineRewardsCase < 0
    ? onlineRewardsSkinData({
        tables: configTables,
        nowSec: orNow,
        serverTimeSec: orNow,
        info: null })
    : onlineRewardsSkinData({
        tables: configTables,
        nowSec: orNow,
        serverTimeSec: orNow,
        todayPassedSec: 3600,
        info: orInfo });
  const orConf = configTables
    .onlineRewardsConf();
  onlineRewardsData.sampleConf = {
    name: orConf?.name ?? null,
    rewardKeys: orConf
      ? Object.keys(orConf.reward) : null,
    welfare: configTables
      .activityWelfareRow(10408)?.name
      ?? null,
    confMissing: configTables
      .onlineRewardsConfMissing() };
  effectiveListItemsFor =
    onlineRewardsListItemsFor(
      onlineRewardsData);
}
if (secretLandSample) {
  if (!configTables) {
    console.error(
      "secretland=sample 需 config.xml");
    process.exit(2);
  }
  const slScores = { secretBoxScore: 3,
    wordsBoxScore: 2,
    materialsBoxScore: 1 };
  secretLandData = secretLandCase < 0
    ? secretLandSkinData({
        tables: configTables })
    : secretLandCase === 1
    ? secretLandSkinData({
        tables: configTables,
        scores: { secretBoxScore: 0,
          wordsBoxScore: 0,
          materialsBoxScore: 0 },
        fubenID: 0,
        jingjiRemainingMs: 125000 })
    : secretLandCase === 2
    ? secretLandSkinData({
        tables: configTables,
        scores: slScores, fubenID: 25,
        jingjiRemainingMs: -500,
        timerStarted: true })
    : secretLandSkinData({
        tables: configTables,
        scores: slScores, fubenID: 25,
        jingjiRemainingMs: 125000 });
  const slConf = configTables
    .secretLandConf();
  secretLandData.sampleConf = {
    name: slConf?.name ?? null,
    fbId: slConf?.fbId ?? null,
    awards: slConf
      ? [slConf.AwardA[0]?.id,
         slConf.AwardB[0]?.id,
         slConf.AwardC[0]?.id] : null,
    confMissing: configTables
      .secretLandConfMissing() };
  effectiveListItemsFor =
    secretLandListItemsFor(
      secretLandData);
}
if (autoReviveSample) {
  if (!configTables) {
    console.error(
      "autorevive=sample 需 config.xml");
    process.exit(2);
  }
  autoReviveData = autoReviveCase < 0
    ? autoReviveSkinData({
        tables: configTables })
    : autoReviveCase === 1
    ? autoReviveSkinData({
        tables: configTables,
        resurrection: 1,
        info: { id: 1,
          fubenReviveCount: -1,
          reviveArr: [4, 6],
          name: "样本怪" } })
    : autoReviveCase === 2
    ? autoReviveSkinData({
        tables: configTables,
        resurrection: 1,
        info: { id: 2,
          fubenReviveCount: 2,
          reviveArr: [],
          name: "样本怪" } })
    : autoReviveSkinData({
        tables: configTables,
        resurrection: 0,
        info: { id: 4,
          fubenReviveCount: 3,
          reviveArr: [1],
          name: "样本怪" } });
  autoReviveData.sampleConf = {
    ids: configTables
      .autoReviveConfIds(),
    confMissing: autoReviveData
      .confMissing };
  effectiveListItemsFor =
    autoReviveListItemsFor(
      autoReviveData);
}
if (mapMaxSample) {
  if (!configTables) {
    console.error(
      "mapmax=sample 需 config.xml");
    process.exit(2);
  }
  const mmSample = {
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
        actorId: 158 }],
    teleport: [
      { name: "传送门", posx: 10, posy: 10,
        mapHide: false },
      { name: "隐藏门", posx: 20, posy: 20,
        mapHide: true }],
  };
  mapMaxData = mapMaxCase < 0
    ? mapMaxSkinData({
        tables: configTables })
    : mapMaxCase === 1
    ? mapMaxSkinData({
        ...mmSample, summonClick: 1 })
    : mapMaxCase === 2
    ? mapMaxSkinData({
        ...mmSample, smallImage: null })
    : mapMaxSkinData(mmSample);
  mapMaxData.sampleConf = {
    skill55: configTables
      .skillLevelRow(55, 1)?.skillName
      ?? null,
    skill58: configTables
      .skillLevelRow(58, 1)?.skillName
      ?? null,
    monster158: configTables
      .monsterRow(158)?.monsterType
      ?? null };
  effectiveListItemsFor =
    mapMaxListItemsFor(mapMaxData);
}
if (mapMiniSample) {
  if (!configTables) {
    console.error(
      "mapmini=sample 需 config.xml");
    process.exit(2);
  }
  const mnSample = {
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
        actorId: 158 }],
    teleport: [
      { name: "传送门", posx: 10, posy: 10,
        mapHide: false },
      { name: "隐藏门", posx: 20, posy: 20,
        mapHide: true }],
    target: { x: 30, y: 12 },
  };
  mapMiniData = mapMiniCase < 0
    ? mapMiniSkinData({
        tables: configTables })
    : mapMiniCase === 1
    ? mapMiniSkinData({
        ...mnSample, ismini: false })
    : mapMiniCase === 2
    ? mapMiniSkinData({
        ...mnSample, imageLoaded: false })
    : mapMiniSkinData(mnSample);
  mapMiniData.sampleConf = {
    monster158: configTables
      .monsterRow(158)?.monsterType
      ?? null };
  effectiveListItemsFor =
    mapMiniListItemsFor(mapMiniData);
}
if (callSample) {
  if (!configTables) {
    console.error(
      "call=sample 需 config.xml");
    process.exit(2);
  }
  const callObj = { type: 1,
    scenesId: 100, x: 25, y: 12,
    name: "样本队长" };
  callData = callCase < 0
    ? callSkinData({
        tables: configTables })
    : callCase === 1
    ? callSkinData({ tables: configTables,
        obj: { ...callObj, type: 2 } })
    : callCase === 2
    ? callSkinData({ tables: configTables,
        obj: { ...callObj,
          scenesId: 999999 } })
    : callSkinData(
        { tables: configTables,
          obj: callObj });
  callData.sampleConf = {
    scene100: configTables
      .sceneRow(100)?.scencename
      ?? null };
  effectiveListItemsFor =
    callListItemsFor(callData);
}
if (violentSample) {
  if (!configTables) {
    console.error(
      "violent=sample 需 config.xml");
    process.exit(2);
  }
  violentData = violentCase < 0
    ? violentSkinData({
        tables: configTables,
        payer: false })
    : violentCase === 1
    ? violentSkinData({
        tables: configTables, tab: 1,
        payer: true, violent: 1,
        balance: 200, vipState: 16 })
    : violentCase === 2
    ? violentSkinData({
        tables: configTables, tab: 0,
        payer: true, violent: 0,
        balance: 100, vipState: 0 })
    : violentSkinData({
        tables: configTables, tab: 0,
        payer: true, violent: 0,
        balance: 200, vipState: 16 });
  const rc = configTables.rageConf();
  violentData.sampleConf = {
    cardLv: rc?.RageCardLv ?? null,
    price: rc?.RagePrice?.[0] ?? null,
    text1: Array.isArray(rc?.text1)
      ? rc.text1.length : null,
    text2: Array.isArray(rc?.text2)
      ? rc.text2.length : null };
  effectiveListItemsFor =
    violentListItemsFor(violentData);
}
if (bossBoxSample) {
  if (!configTables) {
    console.error(
      "bossbox=sample 需 config.xml");
    process.exit(2);
  }
  bossBoxData = bossBoxCase < 0
    ? bossBoxSkinData({
        tables: configTables })
    : bossBoxCase === 1
    ? bossBoxSkinData({
        tables: configTables,
        payer: true, keyNum: 0,
        counts: [0, 0, 2], select: 0 })
    : bossBoxCase === 2
    ? bossBoxSkinData({
        tables: configTables,
        payer: true, keyNum: 5,
        counts: [0, 0, 0] })
    : bossBoxSkinData({
        tables: configTables,
        payer: true, keyNum: 3,
        counts: [2, 1, 1] });
  bossBoxData.sampleConf = {
    rows: [1087, 1086, 1085].map(
      (id) => {
        const r = configTables
          .stdItemRow(id);
        return r ? { id: r.id,
          name: r.name, icon: r.icon,
          cost: r.cost?.[0] ?? null,
          iseffect: r.iseffect,
          itemEff: r.itemEff } : null;
      }) };
  effectiveListItemsFor =
    bossBoxListItemsFor(bossBoxData);
}
if (washRedSample) {
  if (!configTables) {
    console.error(
      "washredname=sample 需 config.xml");
    process.exit(2);
  }
  washRedData = washRedCase < 0
    ? washRedNameSkinData({
        tables: configTables,
        opened: false })
    : washRedCase === 1
    ? washRedNameSkinData({
        tables: configTables,
        recog: 1, npcId: 15 })
    : washRedCase === 2
    ? washRedNameSkinData({
        tables: configTables,
        recog: 1, npcId: 99999,
        washCount: 0 })
    : washRedNameSkinData({
        tables: configTables,
        recog: 1, npcId: 15,
        washCount: 1 });
  washRedData.sampleConf = {
    npc: configTables.npcFunctionRow(15),
    icons: [2, 4].map((t) => {
      const r = configTables
        .numericalIcon(t);
      return r ? { type: t,
        name: r.name, icon: r.icon }
        : null;
    }) };
  effectiveListItemsFor =
    washRedNameListItemsFor(washRedData);
}
if (shabakSample) {
  if (!configTables) {
    console.error(
      "shabakrewards=sample 需 config.xml");
    process.exit(2);
  }
  shabakData = shabakCase < 0
    ? shabakRewardsSkinData({
        tables: configTables,
        opened: false })
    : shabakCase === 1
    ? shabakRewardsSkinData({
        tables: configTables,
        pair26: { a: "", b: "" } })
    : shabakCase === 2
    ? shabakRewardsSkinData({
        tables: configTables,
        noticeId: 99999,
        pair26: { a: "样本城主",
          b: "样本行会" } })
    : shabakRewardsSkinData({
        tables: configTables,
        pair26: { a: "样本城主",
          b: "样本行会" } });
  shabakData.sampleConf = {
    notice: configTables.noticeRow(4),
    rewards: shabakData.rewards.map(
      (r) => ({ id: r.id, type: r.type,
        count: r.count, bg: r.bgSource,
        icon: r.iconSource,
        itemEff: r.itemEff,
        missingConf: r.missingConf })) };
  effectiveListItemsFor =
    shabakRewardsListItemsFor(shabakData);
}
if (npcSample) {
  if (!configTables) {
    console.error("npc=sample 需 config.xml");
    process.exit(2);
  }
  npcData = npcCase < 0
    ? npcSkinData({
        tables: configTables,
        opened: false })
    : npcCase === 1
    ? npcSkinData({
        tables: configTables,
        npcId: 185, level: 30 })
    : npcCase === 2
    ? npcSkinData({
        tables: configTables,
        npcId: 227, level: 30,
        transFuncId: 143 })
    : npcSkinData({
        tables: configTables,
        npcId: 101, level: 30 });
  npcData.sampleConf = {
    npc: configTables.npcRow(
      npcData.npcId),
    items: npcData.items.map(
      (i) => ({ sName: i.sName,
        funcType: i.funcType })),
    trans: npcData.transItems.map(
      (i) => i.sName) };
  effectiveListItemsFor =
    npcListItemsFor(npcData);
}
if (rechargeSample) {
  if (!configTables) {
    console.error(
      "recharge=sample 需 config.xml");
    process.exit(2);
  }
  rechargeData = rechargeCase < 0
    ? rechargeSkinData({
        tables: configTables,
        opened: false })
    : rechargeCase === 1
    ? rechargeSkinData({
        tables: configTables,
        pfID: 10007 })
    : rechargeCase === 2
    ? rechargeSkinData({
        tables: configTables,
        pfID: 99999 })
    : rechargeSkinData({
        tables: configTables,
        pfID: 10001 });
  rechargeData.sampleConf = {
    pfID: rechargeData.pfID,
    slots: rechargeData.slots.map(
      (x) => x.assigned
        ? `${x.labText}/${x.buttonLabel}`
        : null) };
  effectiveListItemsFor =
    rechargeListItemsFor(rechargeData);
}
if (rechargeGameCatSample) {
  if (!configTables) {
    console.error(
      "rechargegamecat=sample 需 config.xml");
    process.exit(2);
  }
  rechargeGameCatData =
    rechargeGameCatCase < 0
    ? rechargeGameCatSkinData({
        tables: configTables,
        opened: false })
    : rechargeGameCatCase === 1
    ? rechargeGameCatSkinData({
        tables: configTables,
        pfID: 10025 })
    : rechargeGameCatCase === 2
    ? rechargeGameCatSkinData({
        tables: configTables,
        pfID: 99999 })
    : rechargeGameCatSkinData({
        tables: configTables,
        pfID: 10001 });
  rechargeGameCatData.sampleConf = {
    pfID: rechargeGameCatData.pfID,
    items: rechargeGameCatData.items.map(
      (x) => `${x.itemName}/${x.btnLab}`
        + `/${x.iconSource}`) };
  effectiveListItemsFor =
    rechargeGameCatListItemsFor(
      rechargeGameCatData);
}
if (rechargeRequestSample) {
  const first = rechargeRequestSkinData({});
  rechargeRequestData =
    rechargeRequestCase < 0
    ? rechargeRequestSkinData({
        inited: false })
    : rechargeRequestCase === 1
    ? rechargeRequestSkinData({
        inited: false, prev: first })
    : rechargeRequestCase === 2
    ? rechargeRequestSkinData({
        inited: true, prev: first })
    : first;
  effectiveListItemsFor =
    rechargeRequestListItemsFor(
      rechargeRequestData);
}
if (recharge4366Sample) {
  const loaded = recharge4366SkinData({
    qrState: "loaded" });
  recharge4366Data =
    recharge4366Case < 0
    ? recharge4366SkinData({
        opened: false })
    : recharge4366Case === 1
    ? loaded
    : recharge4366Case === 2
    ? recharge4366SkinData({
        opened: false, prev: loaded })
    : recharge4366SkinData({});
  effectiveListItemsFor =
    recharge4366ListItemsFor(
      recharge4366Data);
}
if (rechargeQrCodeSample) {
  const loaded = rechargeQrCodeSkinData({
    qrState: "loaded" });
  rechargeQrCodeData =
    rechargeQrCodeCase < 0
    ? rechargeQrCodeSkinData({
        opened: false })
    : rechargeQrCodeCase === 1
    ? loaded
    : rechargeQrCodeCase === 2
    ? rechargeQrCodeSkinData({
        opened: false, prev: loaded })
    : rechargeQrCodeSkinData({});
  effectiveListItemsFor =
    rechargeQrCodeListItemsFor(
      rechargeQrCodeData);
}
if (rechargeQqSample) {
  if (!configTables) {
    console.error(
      "rechargeqq=sample 需 config.xml");
    process.exit(2);
  }
  rechargeQqData = rechargeQqCase < 0
    ? rechargeQqSkinData({
        tables: configTables,
        opened: false })
    : rechargeQqCase === 1
    ? rechargeQqSkinData({
        tables: configTables,
        pfID: 10007 })
    : rechargeQqCase === 2
    ? rechargeQqSkinData({
        tables: configTables,
        pfID: 99999 })
    : rechargeQqSkinData({
        tables: configTables,
        pfID: 10006 });
  effectiveListItemsFor =
    rechargeQqListItemsFor(
      rechargeQqData);
}
if (rechargeF1Sample) {
  if (!configTables) {
    console.error(
      "rechargef1=sample 需 config.xml");
    process.exit(2);
  }
  rechargeF1Data = rechargeF1Case < 0
    ? rechargeF1SkinData({
        tables: configTables,
        opened: false })
    : rechargeF1Case === 1
    ? rechargeF1SkinData({
        tables: configTables,
        pfID: 10008, view: "comi" })
    : rechargeF1Case === 2
    ? rechargeF1SkinData({
        tables: configTables,
        pfID: 99999 })
    : rechargeF1SkinData({
        tables: configTables,
        pfID: 10007 });
  effectiveListItemsFor =
    rechargeF1ListItemsFor(
      rechargeF1Data);
}
if (forgeSample) {
  if (!configTables) {
    console.error(
      "forge=sample 需 config.xml");
    process.exit(2);
  }
  const show3 = configTables
    .forgeConfigRow(3)?.showRewards ?? [];
  forgeData = forgeCase < 0
    ? forgeSkinData({
        tables: configTables,
        opened: false })
    : forgeCase === 1
    ? forgeSkinData({
        tables: configTables,
        probabilityID: 3, itemCount: 25,
        rewards: show3.slice(0, 10) })
    : forgeCase === 2
    ? forgeSkinData({
        tables: configTables,
        probabilityID: 99, itemCount: 25,
        rewards: show3.slice(0, 1) })
    : forgeSkinData({
        tables: configTables,
        probabilityID: 1, itemCount: 25 });
  effectiveListItemsFor =
    forgeListItemsFor(forgeData);
}
if (forgeRecordSample) {
  if (!configTables) {
    console.error(
      "forgerecord=sample 需 config.xml");
    process.exit(2);
  }
  const show1 = configTables
    .forgeConfigRow(1)?.showRewards ?? [];
  const sample = (n, startIdx = 0) =>
    Array.from({ length: n }, (_, i) => {
      const row = configTables
        .stdItemRow(show1[i % show1.length]
          ?.id);
      return {
        desc: forgeRecordDesc(
          new Date(2026, 11, 29, 14, i)
            .getTime(),
          row?.name ?? `物品${i}`),
        idx: startIdx + i };
    });
  forgeRecordData = forgeRecordCase < 0
    ? forgeRecordSkinData(
        { opened: false })
    : forgeRecordCase === 1
    ? forgeRecordSkinData(
        { history: sample(12) })
    : forgeRecordCase === 2
    ? forgeRecordSkinData({
        history: [],
        prev: forgeRecordSkinData(
          { history: sample(2) }) })
    : forgeRecordSkinData(
        { history: sample(3) });
  effectiveListItemsFor =
    forgeRecordListItemsFor(
      forgeRecordData);
}
if (forgeRecycleSample) {
  if (!configTables) {
    console.error(
      "forgerecycle=sample 需 config.xml");
    process.exit(2);
  }
  forgeRecycleData = forgeRecycleCase < 0
    ? forgeRecycleSkinData({
        tables: configTables,
        opened: false })
    : forgeRecycleCase === 1
    ? forgeRecycleSkinData({
        tables: configTables,
        recycleLoaded: true,
        recycleInfo: {},
        checkOpen: (c) =>
          (c?.openDay ?? 1) <= 1,
        vipLv: 0 })
    : forgeRecycleCase === 2
    ? forgeRecycleSkinData({
        tables: configTables,
        ids: [1, 999],
        recycleInfo: {},
        checkOpen: () => false,
        vipLv: 9 })
    : forgeRecycleSkinData({
        tables: configTables,
        recycleLoaded: true,
        checkOpen: () => true,
        vipLv: 1,
        recycleInfo: {
          1: { cd: 90061, num: 1 },
          2: { cd: 1800, num: 0 },
          3: { cd: 0, num: 5 },
          11: { cd: 3600, num: -1 } } });
  effectiveListItemsFor =
    forgeRecycleListItemsFor(
      forgeRecycleData);
}
if (forgeRefiningSample) {
  if (!configTables) {
    console.error(
      "forgerefining=sample 需 config.xml");
    process.exit(2);
  }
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
  forgeRefiningData = forgeRefiningCase < 0
    ? forgeRefiningSkinData({
        tables: configTables,
        opened: false })
    : forgeRefiningCase === 1
    ? forgeRefiningSkinData({
        tables: configTables,
        tabIndex: 1,
        bagEquips: equips.slice(0, 2),
        checkOpen: (c) =>
          (c?.openDay ?? 1) <= 1,
        ownedCount: owned,
        result: { errcode: 0,
          replace: 1,
          currAttr: "11,3|5,10",
          newAttr: "" } })
    : forgeRefiningCase === 2
    ? forgeRefiningSkinData({
        tables: configTables,
        equips,
        checkOpen: () => false,
        ownedCount: owned,
        result: { errcode: 0,
          replace: 0,
          currAttr: "11,2|23,1",
          newAttr: "" } })
    : forgeRefiningSkinData({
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
  effectiveListItemsFor =
    forgeRefiningListItemsFor(
      forgeRefiningData);
}
if (forgeUpStarSample) {
  if (!configTables) {
    console.error(
      "forgeupstar=sample 需 config.xml");
    process.exit(2);
  }
  const owned = (type, id) =>
    type === 2 ? 60000 : 1;
  const equips = [
    { wItemId: 647, series: 11,
      wStar: 0, btCount: 1, topLine: "" },
    { wItemId: 659, series: 22,
      wStar: 3, btCount: 1, topLine: "" },
    { wItemId: 656, series: 33,
      wStar: 7, btCount: 1, topLine: "" }];
  forgeUpStarData = forgeUpStarCase < 0
    ? forgeUpStarSkinData({
        tables: configTables,
        opened: false })
    : forgeUpStarCase === 1
    ? forgeUpStarSkinData({
        tables: configTables,
        equips: [{ wItemId: 659,
          series: 22, wStar: 12,
          btCount: 1, topLine: "" }],
        ownedCount: owned,
        sectionOpenDay: 99 })
    : forgeUpStarCase === 2
    ? forgeUpStarSkinData({
        tables: configTables,
        equips: [{ wItemId: 647,
          series: 11, wStar: 6,
          btCount: 1, topLine: "" }],
        ownedCount: owned,
        checkedItemIds: [852],
        sectionOpenDay: 99,
        result: { errcode: 4 } })
    : forgeUpStarSkinData({
        tables: configTables,
        equips,
        suitEquips: [
          { wItemId: 859, series: 44,
            wStar: 0, btCount: 1,
            topLine: "" }],
        ownedCount: owned,
        checkedItemIds: [954],
        sectionOpenDay: 99 });
  effectiveListItemsFor =
    forgeUpStarListItemsFor(
      forgeUpStarData);
}
if (forgeSynthesisSample) {
  if (!configTables) {
    console.error(
      "forgesynthesis=sample 需 config.xml");
    process.exit(2);
  }
  forgeSynthesisData = forgeSynthesisCase < 0
    ? forgeSynthesisSkinData({
        tables: configTables,
        opened: false })
    : forgeSynthesisCase === 1
    ? forgeSynthesisSkinData({
        tables: configTables,
        level: 99, circle: 6, openDay: 99,
        gameMode: 0, tadIdx: 2,
        tabListIdx: 1,
        ownedCount: (type) =>
          type === 2 ? 60000
          : type === 4 ? 100 : 5,
        checkOpen: (c) => !c?.vip })
    : forgeSynthesisCase === 2
    ? forgeSynthesisSkinData({
        tables: configTables,
        level: 1, circle: 0, openDay: 1,
        gameMode: 0, tadIdx: 1,
        tabListIdx: 9,
        ownedCount: (type) =>
          type === 2 ? 60000 : 2,
        checkOpen: () => true })
    : forgeSynthesisSkinData({
        tables: configTables,
        level: 99, circle: 6, openDay: 99,
        gameMode: 0,
        ownedCount: (type) =>
          type === 2 ? 60000 : 2,
        checkOpen: () => true });
  effectiveListItemsFor =
    forgeSynthesisListItemsFor(
      forgeSynthesisData);
}
if (forgeWinSample) {
  if (!configTables) {
    console.error(
      "forgewin=sample 需 config.xml");
    process.exit(2);
  }
  const childInput = {
    equips: [
      { wItemId: 647, series: 11,
        wStar: 0, btCount: 1, topLine: "" },
      { wItemId: 659, series: 22,
        wStar: 3, btCount: 1, topLine: "" },
      { wItemId: 656, series: 33,
        wStar: 7, btCount: 1, topLine: "" }],
    suitEquips: [
      { wItemId: 859, series: 44,
        wStar: 0, btCount: 1,
        topLine: "" }],
    ownedCount: (type, id) =>
      type === 2 ? 60000 : 1,
    checkedItemIds: [954],
    sectionOpenDay: 99 };
  forgeWinData = forgeWinCase < 0
    ? forgeWinSkinData({
        tables: configTables,
        opened: false })
    : forgeWinCase === 1
    ? forgeWinSkinData({
        tables: configTables,
        closed: true, childInput })
    : forgeWinCase === 2
    ? forgeWinSkinData({
        tables: configTables,
        reopen: true, childInput })
    : forgeWinSkinData({
        tables: configTables,
        childInput });
  effectiveListItemsFor =
    forgeWinListItemsFor(forgeWinData);
}
if (baptismWinSample) {
  if (!configTables) {
    console.error(
      "baptismwin=sample 需 config.xml");
    process.exit(2);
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
  baptismWinData = baptismWinCase < 0
    ? baptismWinSkinData({
        tables: configTables,
        opened: false })
    : baptismWinCase === 1
    ? baptismWinSkinData({
        tables: configTables,
        closed: true, childInput })
    : baptismWinCase === 2
    ? baptismWinSkinData({
        tables: configTables,
        reopen: true, childInput })
    : baptismWinSkinData({
        tables: configTables,
        childInput });
  effectiveListItemsFor =
    baptismWinListItemsFor(baptismWinData);
}
if (recycleWinSample) {
  if (!configTables) {
    console.error(
      "recyclewin=sample 需 config.xml");
    process.exit(2);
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
  recycleWinData = recycleWinCase < 0
    ? recycleWinSkinData({
        tables: configTables,
        opened: false })
    : recycleWinCase === 1
    ? recycleWinSkinData({
        tables: configTables, idx: 1,
        visited: [0],
        recycleInput, synthesisInput })
    : recycleWinCase === 2
    ? recycleWinSkinData({
        tables: configTables,
        closed: true, visited: [1],
        recycleInput, synthesisInput })
    : recycleWinSkinData({
        tables: configTables,
        recycleInput, synthesisInput });
  effectiveListItemsFor =
    recycleWinListItemsFor(recycleWinData);
}
if (tipsSkillDescSample) {
  if (!configTables) {
    console.error(
      "tipsskilldesc=sample 需 config.xml");
    process.exit(2);
  }
  let realDesc = null;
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
  tipsSkillDescData =
    tipsSkillDescCase < 0
    ? tipsSkillDescSkinData({
        tables: configTables,
        opened: false })
    : tipsSkillDescCase === 1
    ? tipsSkillDescSkinData({
        tables: configTables,
        input: { conds: null,
          desc: realDesc },
        xy: { x: 100, y: 50 } })
    : tipsSkillDescCase === 2
    ? tipsSkillDescSkinData({
        tables: configTables,
        input: fullInput,
        xy: { x: 1200, y: 700 },
        size: { width: 335,
          height: 100 },
        closed: true })
    : tipsSkillDescSkinData({
        tables: configTables,
        input: fullInput,
        xy: { x: 100, y: 50 } });
  effectiveListItemsFor =
    tipsSkillDescListItemsFor(
      tipsSkillDescData);
}
if (tipsMoneySample) {
  if (!configTables) {
    console.error(
      "tipsmoney=sample 需 config.xml");
    process.exit(2);
  }
  const realDesc = configTables
    .numericalIcon?.(1)?.description
    ?? null;
  tipsMoneyData =
    tipsMoneyCase < 0
    ? tipsMoneySkinData({
        opened: false })
    : tipsMoneyCase === 1
    ? tipsMoneySkinData({
        input: "|C:0xb4926c&T:金币|"
          + "|S:24&U:1&T:说明|平文",
        xy: { x: 1200, y: 700 },
        size: { width: 335,
          height: 100 } })
    : tipsMoneyCase === 2
    ? tipsMoneySkinData({
        input: realDesc,
        xy: { x: 1200, y: 700 },
        size: { width: 335,
          height: 100 },
        closed: true })
    : tipsMoneySkinData({
        input: realDesc,
        xy: { x: 100, y: 50 } });
  effectiveListItemsFor =
    tipsMoneyListItemsFor(tipsMoneyData);
}
if (tipsBuffSample) {
  if (!configTables) {
    console.error(
      "tipsbuff=sample 需 config.xml");
    process.exit(2);
  }
  const realName = [...configTables
    .buffs.values()]
    .find((r) => r.name)?.name ?? null;
  tipsBuffData =
    tipsBuffCase < 0
    ? tipsBuffSkinData({
        opened: false })
    : tipsBuffCase === 1
    ? tipsBuffSkinData({
        input: "",
        xy: { x: 500, y: 500 },
        prevData: realName,
        prevText: realName,
        prevXy: { x: 10, y: 20 } })
    : tipsBuffCase === 2
    ? tipsBuffSkinData({
        input: realName,
        xy: { x: 1200, y: 700 },
        size: { width: 200,
          height: 100 },
        closed: true })
    : tipsBuffSkinData({
        input: realName,
        xy: { x: 100, y: 50 } });
  effectiveListItemsFor =
    tipsBuffListItemsFor(tipsBuffData);
}
if (tipsDropSample) {
  if (!configTables) {
    console.error(
      "tipsdrop=sample 需 config.xml");
    process.exit(2);
  }
  const realName = [...configTables
    .items.values()]
    .find((r) => r.name)?.name ?? null;
  const dropText = realName
    ? "金币\n" + realName : null;
  tipsDropData =
    tipsDropCase < 0
    ? tipsDropSkinData({
        opened: false })
    : tipsDropCase === 1
    ? tipsDropSkinData({
        input: "",
        xy: { x: 500, y: 500 },
        prevData: dropText,
        prevText: dropText,
        prevXy: { x: 10, y: 20 } })
    : tipsDropCase === 2
    ? tipsDropSkinData({
        input: dropText,
        xy: { x: 1200, y: 700 },
        closed: true })
    : tipsDropSkinData({
        input: dropText,
        xy: { x: 200, y: 100 } });
  effectiveListItemsFor =
    tipsDropListItemsFor(tipsDropData);
}
if (tipsLookRewardsSample) {
  if (!configTables) {
    console.error(
      "tipslookrewards=sample 需 config.xml");
    process.exit(2);
  }
  const realDesc = Object.values(
    configTables.npcConfRaw ?? {})
    .find((r) => r.lookRewardStr
      && r.lookRewardDesc)
    ?.lookRewardDesc ?? null;
  tipsLookRewardsData =
    tipsLookRewardsCase < 0
    ? tipsLookRewardsSkinData({
        opened: false })
    : tipsLookRewardsCase === 1
    ? tipsLookRewardsSkinData({
        input: "",
        xy: { x: 500, y: 500 },
        prevText: tipsLookRewardsSkinData({
          input: realDesc,
          xy: { x: 10, y: 20 } }).text,
        prevXy: { x: 10, y: 20 } })
    : tipsLookRewardsCase === 2
    ? tipsLookRewardsSkinData({
        input: realDesc,
        xy: { x: 1200, y: 700 },
        size: { width: 254,
          height: 100 },
        closed: true })
    : tipsLookRewardsSkinData({
        input: realDesc,
        xy: { x: 100, y: 50 } });
  effectiveListItemsFor =
    tipsLookRewardsListItemsFor(
      tipsLookRewardsData);
}
if (tipsSoldierSoulSample) {
  if (!configTables) {
    console.error(
      "tipssoldiersoul=sample 需 config.xml");
    process.exit(2);
  }
  const info = { soulOrder: 9,
    soulLv: 10, soulStar: 7,
    soulTopLine: "91,10" };
  const base = {
    input: { ID: 3, TYPE: 1 },
    xy: { x: 100, y: 50 },
    ownWeaponInfo: { 3: info },
    tables: configTables,
    bindLabHeight: 120 };
  if (tipsSoldierSoulCase < 0)
    tipsSoldierSoulData =
      tipsSoldierSoulSkinData({
        opened: false });
  else if (tipsSoldierSoulCase === 1) {
    const prev =
      tipsSoldierSoulSkinData(base);
    tipsSoldierSoulData =
      tipsSoldierSoulSkinData({
        ...base,
        input: { ID: 3, TYPE: 9 },
        xy: { x: 1200, y: 700 },
        size: { width: 311, height: 200 },
        prev: { nameText: prev.nameText,
          bindText: prev.bindText,
          xy: prev.xy,
          starRows: prev.starRows,
          starGrpY: prev.starGrpY } });
  } else if (tipsSoldierSoulCase === 2)
    tipsSoldierSoulData =
      tipsSoldierSoulSkinData({
        ...base,
        xy: { x: 1200, y: 700 },
        size: { width: 311, height: 200 },
        closed: true });
  else
    tipsSoldierSoulData =
      tipsSoldierSoulSkinData(base);
  effectiveListItemsFor =
    tipsSoldierSoulListItemsFor(
      tipsSoldierSoulData);
}
if (tipsActorSample) {
  const base = { cur: 999,
    tar: 1000, type: 2 };
  if (tipsActorCase < 0)
    tipsActorData =
      tipsActorSkinData({
        opened: false });
  else if (tipsActorCase === 1) {
    const prev =
      tipsActorSkinData(base);
    tipsActorData =
      tipsActorSkinData({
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
  } else if (tipsActorCase === 2)
    tipsActorData =
      tipsActorSkinData({
        ...base, closed: true });
  else
    tipsActorData =
      tipsActorSkinData(base);
  effectiveListItemsFor =
    tipsActorListItemsFor(
      tipsActorData);
}
if (tipsBossRefreshSample) {
  if (!configTables
      && tipsBossRefreshCase >= 0) {
    console.error(
      "tipsbossrefresh=sample 需 config.xml");
    process.exit(2);
  }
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
  if (tipsBossRefreshCase < 0)
    tipsBossRefreshData =
      tipsBossRefreshSkinData({
        opened: false });
  else if (tipsBossRefreshCase === 1) {
    const prev =
      tipsBossRefreshSkinData({
        entry: entry1,
        tables: configTables });
    tipsBossRefreshData =
      tipsBossRefreshSkinData({
        entry: { bossId: 99,
          entityid: 999999,
          showwindow: 1, mold: 2 },
        tables: configTables,
        prev: prevOf(prev) });
  } else if (tipsBossRefreshCase === 2) {
    const shown =
      tipsBossRefreshSkinData({
        entry: entry1,
        tables: configTables,
        checkBoxSelected: true,
        clickCheck: true });
    tipsBossRefreshData =
      tipsBossRefreshSkinData({
        entry: { bossId: 12,
          entityid: 146,
          showwindow: 2, mold: 3 },
        tables: configTables,
        prev: { ...prevOf(shown),
          bottom: 350, alpha: 0 },
        closed: true });
  } else
    tipsBossRefreshData =
      tipsBossRefreshSkinData({
        entry: entry1,
        tables: configTables });
  effectiveListItemsFor =
    tipsBossRefreshListItemsFor(
      tipsBossRefreshData);
}
if (tipsUseItemSample) {
  if (!configTables
      && tipsUseItemCase >= 0) {
    console.error(
      "tipsuseitem=sample 需 config.xml");
    process.exit(2);
  }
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
  if (tipsUseItemCase < 0)
    tipsUseItemData =
      tipsUseItemSkinData({
        opened: false });
  else if (tipsUseItemCase === 1)
    tipsUseItemData =
      tipsUseItemSkinData({
        item: { wItemId: 823,
          series: 2002, btCount: 1,
          bagType: 0,
          isUserItem: true },
        type: 4,
        tables: configTables });
  else if (tipsUseItemCase === 2) {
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
    tipsUseItemData =
      tipsUseItemSkinData({
        item: { wItemId: 823,
          series: 4004, btCount: 1 },
        type: 1,
        tables: configTables,
        prev: { ...prevOf(missing),
          bottom: 350, alpha: 0 },
        closed: true });
  } else
    tipsUseItemData =
      tipsUseItemSkinData({
        item: item269, type: 1,
        tables: configTables });
  effectiveListItemsFor =
    tipsUseItemListItemsFor(
      tipsUseItemData);
}
if (tipsUseItem2Sample) {
  if (!configTables
      && tipsUseItem2Case >= 0) {
    console.error(
      "tipsuseitem2=sample 需 config.xml");
    process.exit(2);
  }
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
  if (tipsUseItem2Case < 0)
    tipsUseItem2Data =
      tipsUseItem2SkinData({
        opened: false });
  else if (tipsUseItem2Case === 1) {
    const first =
      tipsUseItem2SkinData({
        item: item383,
        tables: configTables,
        numClicks: ["sub", "sub"] });
    tipsUseItem2Data =
      tipsUseItem2SkinData({
        item: { wItemId: 412,
          series: 2002, btCount: 2,
          bagType: 0,
          isUserItem: true },
        tables: configTables,
        bagItem: null,
        prev: prevOf(first) });
  } else if (tipsUseItem2Case === 2) {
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
    tipsUseItem2Data =
      tipsUseItem2SkinData({
        item: { wItemId: 412,
          series: 4004, btCount: 1 },
        tables: configTables,
        prev: { ...prevOf(missing),
          bottom: 350, alpha: 0 },
        closed: true });
  } else
    tipsUseItem2Data =
      tipsUseItem2SkinData({
        item: item383,
        tables: configTables,
        numClicks: ["sub", "sub"] });
  effectiveListItemsFor =
    tipsUseItem2ListItemsFor(
      tipsUseItem2Data);
}
if (tipsGoodEquipSample) {
  if (!configTables
      && tipsGoodEquipCase >= 0) {
    console.error(
      "tipsgoodequip=sample 需 config.xml");
    process.exit(2);
  }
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
  if (tipsGoodEquipCase < 0)
    tipsGoodEquipData =
      tipsGoodEquipSkinData({
        opened: false });
  else if (tipsGoodEquipCase === 1)
    tipsGoodEquipData =
      tipsGoodEquipSkinData({
        item: { wItemId: 401,
          series: 2002, btCount: 1,
          bagType: 1,
          isUserItem: true },
        tables: configTables,
        circle: 19 });
  else if (tipsGoodEquipCase === 2) {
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
    tipsGoodEquipData =
      tipsGoodEquipSkinData({
        item: { wItemId: 401,
          series: 4004, btCount: 1,
          bagType: 1 },
        tables: configTables,
        circle: 5,
        prev: { ...prevOf(missing),
          bottom: 350, alpha: 0 },
        closed: true });
  } else
    tipsGoodEquipData =
      tipsGoodEquipSkinData({
        item: item46,
        tables: configTables,
        circle: 5 });
  effectiveListItemsFor =
    tipsGoodEquipListItemsFor(
      tipsGoodEquipData);
}
if (tipsEquipFashionSample) {
  if (!configTables
      && tipsEquipFashionCase >= 0) {
    console.error(
      "tipsequipfashion=sample"
      + " 需 config.xml");
    process.exit(2);
  }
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
  const item1027 = {
    kind: "userItem", wItemId: 1027,
    series: 1001, btCount: 1,
    bagType: 2 };
  if (tipsEquipFashionCase < 0)
    tipsEquipFashionData =
      tipsEquipFashionSkinData({
        opened: false });
  else if (tipsEquipFashionCase === 1)
    tipsEquipFashionData =
      tipsEquipFashionSkinData({
        ...base,
        input: { kind: "userItem",
          wItemId: 1059, series: 2002,
          btCount: 3, bagType: 2 } });
  else if (tipsEquipFashionCase === 2) {
    const first =
      tipsEquipFashionSkinData({
        ...base, input: item1027 });
    const missing =
      tipsEquipFashionSkinData({
        ...base,
        input: { kind: "userItem",
          wItemId: 999999,
          series: 3003, btCount: 1,
          bagType: 2 },
        prev: prevOf(first) });
    tipsEquipFashionData =
      tipsEquipFashionSkinData({
        ...base, input: item1027,
        prev: prevOf(missing),
        closed: true });
  } else
    tipsEquipFashionData =
      tipsEquipFashionSkinData({
        ...base, input: item1027 });
  effectiveListItemsFor =
    tipsEquipFashionListItemsFor(
      tipsEquipFashionData);
}
if (tipsInsuffResourcesSample) {
  const prevOf = (d) => ({
    moneyType: d.moneyType,
    text: d.text, raw: d.raw,
    segments: d.segments,
    textAssigned: d.textAssigned });
  if (tipsInsuffResourcesCase < 0)
    tipsInsuffResourcesData =
      tipsInsuffResourcesSkinData({
        opened: false });
  else if (tipsInsuffResourcesCase === 1)
    tipsInsuffResourcesData =
      tipsInsuffResourcesSkinData({
        moneyTypeArg: 3 });
  else if (tipsInsuffResourcesCase === 2) {
    const first =
      tipsInsuffResourcesSkinData({
        moneyTypeArg: 4 });
    const closed =
      tipsInsuffResourcesSkinData({
        moneyTypeArg: 4,
        prev: prevOf(first),
        closed: true });
    tipsInsuffResourcesData =
      tipsInsuffResourcesSkinData({
        prev: prevOf(closed) });
  } else
    tipsInsuffResourcesData =
      tipsInsuffResourcesSkinData({
        moneyTypeArg: 4 });
  effectiveListItemsFor =
    tipsInsuffResourcesListItemsFor(
      tipsInsuffResourcesData);
}
if (tipsEquipContrastSample) {
  const side = (over = {}) => ({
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
  if (tipsEquipContrastCase < 0)
    tipsEquipContrastData =
      tipsEquipContrastSkinData({
        opened: false });
  else if (tipsEquipContrastCase === 1)
    tipsEquipContrastData =
      tipsEquipContrastSkinData({
        left: side({ cfg: { type: 150,
          showQuality: 0 } }),
        right: side({
          item: { wItemId: 200 },
          cfg: { id: 200,
            name: "骨玉权杖",
            showQuality: 4 } }) });
  else if (tipsEquipContrastCase === 2) {
    const mk = (prev) =>
      tipsEquipContrastSkinData({
        left: side({ item: { wStar: 3 },
          rest: { upstarRows: { 3: {
            attribute: [
              { type: 5, value: 6 }] } },
            bindLabHeight: 120 } }),
        right: side({
          item: { wItemId: 200 },
          cfg: { id: 200,
            name: "骨玉权杖",
            showQuality: 5 } }),
        prev });
    tipsEquipContrastData = mk(mk(null));
  } else
    tipsEquipContrastData =
      tipsEquipContrastSkinData({
        left: side({
          item: { topLine: "5,3|30,2" },
          cfg: { suitId: 101,
            resonanceId: 7 },
          rest: {
            suitCfg: {
              NeedItemId: { 1: 100, 2: 101 },
              suitnum: 2,
              attr: [{ type: 5,
                value: 9 }] },
            ownedIds: [100],
            needNames: { 100: "裁决之杖",
              101: "圣战头盔" },
            resonanceCfg: { attr: [
              { itemid: 100,
                attr: [{ type: 30,
                  value: 4 }] }] },
            equips: [{ wItemId: 100 }] } }),
        right: side({
          item: { wItemId: 200, wStar: 7 },
          cfg: { id: 200,
            name: "骨玉权杖", type: 150,
            showQuality: 5 },
          rest: { upstarRows: { 7: {
            attribute: [
              { type: 5, value: 12 }] } },
            bindLabHeight: 140 } }),
        xy: { x: 10, y: 20 } });
  effectiveListItemsFor =
    tipsEquipContrastListItemsFor(
      tipsEquipContrastData);
}
if (tipsStarLevelSample) {
  if (tipsStarLevelCase < 0)
    tipsStarLevelData =
      tipsStarLevelSkinData({});
  else if (tipsStarLevelCase === 1)
    tipsStarLevelData =
      tipsStarLevelSkinData({
        starImg: "common_xx",
        starVis: true, rowWStar: 7 });
  else if (tipsStarLevelCase === 2)
    tipsStarLevelData =
      tipsStarLevelSkinData({
        starVis: false,
        prev: tipsStarLevelSkinData({
          starImg: "forge_xx1",
          starVis: true }) });
  else
    tipsStarLevelData =
      tipsStarLevelSkinData({
        starImg: "forge_xx1",
        starVis: true, rowWStar: 3 });
  effectiveListItemsFor =
    tipsStarLevelListItemsFor(
      tipsStarLevelData);
}
if (tipsAttrItemSample) {
  if (tipsAttrItemCase < 0)
    tipsAttrItemData =
      tipsAttrItemSkinData({});
  else if (tipsAttrItemCase === 1)
    tipsAttrItemData =
      tipsAttrItemSkinData({
        attrType: 2, str: "numsx_4",
        attrNum: -5 });
  else if (tipsAttrItemCase === 2)
    tipsAttrItemData =
      tipsAttrItemSkinData({
        destroyed: true,
        prev: tipsAttrItemSkinData({
          attrType: 1,
          str: "numsx_11",
          attrNum: 250 }) });
  else
    tipsAttrItemData =
      tipsAttrItemSkinData({
        attrType: 1, str: "numsx_11",
        attrNum: 250 });
  effectiveListItemsFor =
    tipsAttrItemListItemsFor(
      tipsAttrItemData);
}
if (tipsEquipSample) {
  const row = { id: 1001,
    name: "测试之剑",
    showQuality: 3, type: 10,
    packageType: 1,
    staitcAttrs: [
      { type: 5, value: 10 },
      { type: 30, value: 7 }],
    conds: [{ cond: 1, value: 80 }],
    desc: "一把剑",
    denyDeal: 1, denySell: 1,
    UseLimit: { CanUseCount: 9 } };
  const worn = () =>
    tipsEquipSkinData({
      kind: "userItem",
      tipsType: 2,
      item: { wItemId: 1001,
        bagType: 1, topLine: "5,3" },
      stdRow: row, surplus: 5 });
  if (tipsEquipCase < 0)
    tipsEquipData =
      tipsEquipSkinData({});
  else if (tipsEquipCase === 1)
    tipsEquipData =
      tipsEquipSkinData({
        kind: "stdItems",
        item: { id: 2001, name: "材料",
          packageType: 0,
          showQuality: 5,
          type: 127, dup: 2,
          desc: "料" },
        prev: { ...worn(),
          splitDataSet: false } });
  else if (tipsEquipCase === 2)
    tipsEquipData =
      tipsEquipSkinData({
        closed: true,
        prev: worn() });
  else if (tipsEquipCase === 3)
    tipsEquipData =
      tipsEquipSkinData({
        kind: "stdItems",
        item: { id: 2002, name: "药",
          packageType: 0,
          showQuality: 1, type: 128 },
        prev: worn() });
  else if (tipsEquipCase === 4)
    tipsEquipData =
      tipsEquipSkinData({
        kind: "userItem",
        tipsType: 2,
        item: { wItemId: 1001,
          bagType: 1, wStar: 3,
          sourceStr: "出处" },
        stdRow: row, surplus: 5,
        bindLabHeight: 100,
        upstarRowsFor: () => ({ 3: {
          attribute: [
            { type: 5, value: 6 }] } }) });
  else if (tipsEquipCase === 5)
    tipsEquipData =
      tipsEquipSkinData({
        kind: "userItem",
        tipsType: 2,
        item: { wItemId: 1001,
          btCount: 5 },
        stdRow: { ...row, dup: 2,
          isShowUseBtn: 1 },
        isTouch: true,
        bindLabHeight: 80 });
  else if (tipsEquipCase === 6)
    tipsEquipData =
      tipsEquipSkinData({
        kind: "userItem",
        tipsType: 2,
        item: { wItemId: 1001,
          bagType: 1, sourceStr: "" },
        stdRow: { ...row,
          suitId: 101,
          resonanceId: 7 },
        suitCfgFor: () => ({
          NeedItemId:
            [1001, 1002, 1003],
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
            suitId: 101 } })[id]
          ?? null,
        equips: [{ wItemId: 1001 }],
        suitEquips:
          [{ wItemId: 1002 }] });
  else
    tipsEquipData = worn();
  effectiveListItemsFor =
    tipsEquipListItemsFor(
      tipsEquipData);
}
if (getPropsSample) {
  if (getPropsCase < 0)
    getPropsData =
      getPropsSkinData({});
  else if (getPropsCase === 1)
    getPropsData =
      getPropsSkinData({
        openArg: {
          consume: { type: 1, id: 5 },
          route: [] },
        itemInfoFor: () =>
          ["元宝", "", null, -1],
        openWindowFor: () => null });
  else if (getPropsCase === 2)
    getPropsData =
      getPropsSkinData({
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
  else
    getPropsData =
      getPropsSkinData({
        openArg: {
          consume:
            [{ type: 0, id: 1001 }],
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
  effectiveListItemsFor =
    getPropsListItemsFor(
      getPropsData);
}
if (gaimItemSample) {
  if (gaimItemCase < 0)
    gaimItemData =
      gaimItemSkinData({});
  else if (gaimItemCase === 1)
    gaimItemData =
      gaimItemSkinData({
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
  else if (gaimItemCase === 2)
    gaimItemData =
      gaimItemSkinData({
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
  else
    gaimItemData =
      gaimItemSkinData({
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
  effectiveListItemsFor =
    gaimItemListItemsFor(
      gaimItemData);
}
if (giftSelectSample) {
  giftSelectData =
    buildGiftSelectSample(
      giftSelectCase);
  effectiveListItemsFor =
    giftSelectListItemsFor(
      giftSelectData);
}
if (giftShowSample) {
  giftShowData =
    buildGiftShowSample(
      giftShowCase);
  effectiveListItemsFor =
    giftShowListItemsFor(
      giftShowData);
}
if (commonDialogSample) {
  commonDialogData =
    buildCommonDialogSample(
      commonDialogCase);
  effectiveListItemsFor =
    commonDialogListItemsFor(
      commonDialogData);
}
if (commonTarBtnSample) {
  commonTarBtnData =
    buildCommonTarBtnSample(
      commonTarBtnCase);
  effectiveListItemsFor =
    commonTarBtnListItemsFor(
      commonTarBtnData);
}
if (circleTipsSample) {
  circleTipsData =
    buildCircleTipsSample(
      circleTipsCase);
  effectiveListItemsFor =
    circleTipsListItemsFor(
      circleTipsData);
}
if (commonViewSample) {
  commonViewData =
    buildCommonViewSample(
      commonViewCase);
  effectiveListItemsFor =
    commonViewListItemsFor(
      commonViewData);
}
if (versionUpdateSample) {
  versionUpdateData =
    buildVersionUpdateSample(
      versionUpdateCase);
  effectiveListItemsFor =
    versionUpdateListItemsFor(
      versionUpdateData);
}
if (activityCommonSample) {
  activityCommonData =
    buildActivityCommonSample(
      activityCommonCase);
  effectiveListItemsFor =
    activityCommonListItemsFor(
      activityCommonData);
}
if (yyFuliSample) {
  yyFuliData =
    buildYyFuliSample(yyFuliCase);
  effectiveListItemsFor =
    yyPlatformFuliListItemsFor(
      yyFuliData);
}
if (yyWxGiftSample) {
  yyWxGiftData =
    buildYyWxGiftSample(yyWxGiftCase);
  effectiveListItemsFor =
    yyWxGiftListItemsFor(
      yyWxGiftData);
}
if (yyLobbySample) {
  yyLobbyData =
    buildYyLobbySample(yyLobbyCase);
  effectiveListItemsFor =
    yyLobbyPrivilegesListItemsFor(
      yyLobbyData);
}
if (yyMemberSample) {
  yyMemberData =
    buildYyMemberSample(yyMemberCase);
  effectiveListItemsFor =
    yyMemberListItemsFor(
      yyMemberData);
}
if (yyChaoWanSample) {
  yyChaoWanData =
    buildYyChaoWanSample(yyChaoWanCase);
  effectiveListItemsFor =
    yyChaoWanListItemsFor(
      yyChaoWanData);
}
if (qqLobbySample) {
  qqLobbyData =
    buildQqLobbySample(qqLobbyCase);
  effectiveListItemsFor =
    qqLobbyListItemsFor(
      qqLobbyData);
}
if (fuli360Sample) {
  fuli360Data =
    buildFuli360Sample(fuli360Case);
  effectiveListItemsFor =
    fuli360ListItemsFor(
      fuli360Data);
}
if (fuli7gameSample) {
  fuli7gameData =
    buildFuli7gameSample(fuli7gameCase);
  effectiveListItemsFor =
    fuli7gameListItemsFor(
      fuli7gameData);
}
if (fuliSogouSample) {
  fuliSogouData =
    buildFuliSogouSample(fuliSogouCase);
  effectiveListItemsFor =
    fuliSogouListItemsFor(
      fuliSogouData);
}
if (fuliSogouMicroSample) {
  fuliSogouMicroData =
    buildFuliSogouMicroSample(
      fuliSogouMicroCase);
  effectiveListItemsFor =
    fuliSogouMicroListItemsFor(
      fuliSogouMicroData);
}
if (ku25SuperVipSample) {
  ku25SuperVipData =
    buildKu25SuperVipSample(
      ku25SuperVipCase);
  effectiveListItemsFor =
    ku25SuperVipListItemsFor(
      ku25SuperVipData);
}
if (vipCodeSample) {
  vipCodeData =
    buildVipCodeSample(vipCodeCase);
  effectiveListItemsFor =
    vipCodeListItemsFor(vipCodeData);
}
// FuLi360Win 大玩家窗皮肤
// (认证窗 EXML 不引用,
// 按 viewSkinClass 另建清单)
const buildFuli360Sub = (
    intrinsicFor = null) => {
  const sub = fuli360Data?.viewSkinClass
    ? skinFor(fuli360Data.viewSkinClass)
    : null;
  return sub
    ? buildDrawList(sub, {
        resIndex, skinFor,
        listItemsFor:
          effectiveListItemsFor,
        ...(intrinsicFor
          ? { intrinsicFor } : {}),
      }) : null;
};
// Fuli7GameWXGiftWin 微信窗皮肤
// (VIP 窗 EXML 不引用,
// 按 viewSkinClass 另建清单)
const buildFuli7gameSub = (
    intrinsicFor = null) => {
  const sub = fuli7gameData?.viewSkinClass
    ? skinFor(fuli7gameData.viewSkinClass)
    : null;
  return sub
    ? buildDrawList(sub, {
        resIndex, skinFor,
        listItemsFor:
          effectiveListItemsFor,
        ...(intrinsicFor
          ? { intrinsicFor } : {}),
      }) : null;
};
// FuliSogouWeixinWin 微信窗
// 皮肤 (VIP 窗 EXML 不引用,
// 按 viewSkinClass 另建清单)
const buildFuliSogouSub = (
    intrinsicFor = null) => {
  const sub = fuliSogouData?.viewSkinClass
    ? skinFor(fuliSogouData.viewSkinClass)
    : null;
  return sub
    ? buildDrawList(sub, {
        resIndex, skinFor,
        listItemsFor:
          effectiveListItemsFor,
        ...(intrinsicFor
          ? { intrinsicFor } : {}),
      }) : null;
};
if (qqVipFuLiSample) {
  qqVipFuLiData =
    buildQqVipFuLiSample(qqVipFuLiCase);
  effectiveListItemsFor =
    qqVipFuLiListItemsFor(
      qqVipFuLiData);
}
// QQVipCode 二维码子窗皮肤
// (QQVipFuLiSkin EXML 不引用,
// 按 viewSkinClass 另建清单)
const buildQqVipCodeSub = (
    intrinsicFor = null) => {
  const sub = qqVipFuLiData?.viewSkinClass
    ? skinFor(qqVipFuLiData.viewSkinClass)
    : null;
  return sub
    ? buildDrawList(sub, {
        resIndex, skinFor,
        listItemsFor:
          effectiveListItemsFor,
        ...(intrinsicFor
          ? { intrinsicFor } : {}),
      }) : null;
};
// 锻造父壳子面板皮肤 (ForgeWinSkin
// EXML 不引用, 按 viewSkinClass
// 从类名索引另建清单合并)
const forgeWinSubSkin =
  forgeWinData?.viewSkinClass
  ? skinFor(forgeWinData.viewSkinClass)
  : null;
const buildForgeWinSub = (
    intrinsicFor = null) =>
  forgeWinSubSkin
    ? buildDrawList(forgeWinSubSkin, {
        resIndex, skinFor,
        listItemsFor:
          effectiveListItemsFor,
        ...(intrinsicFor
          ? { intrinsicFor } : {}),
      }) : null;
// 洗炼父壳子面板皮肤 (同
// ForgeWinSkin, 子洗炼皮肤
// 按 viewSkinClass 另建清单)
const baptismWinSubSkin =
  baptismWinData?.viewSkinClass
  ? skinFor(baptismWinData.viewSkinClass)
  : null;
const buildBaptismWinSub = (
    intrinsicFor = null) =>
  baptismWinSubSkin
    ? buildDrawList(baptismWinSubSkin, {
        resIndex, skinFor,
        listItemsFor:
          effectiveListItemsFor,
        ...(intrinsicFor
          ? { intrinsicFor } : {}),
      }) : null;
// 回收父壳两子面板皮肤
// (RecycleWinSkin EXML 不
// 引用, 按 viewSkinClasses
// 另建清单合并进 pageGroup)
const buildRecycleWinSubs = (
    intrinsicFor = null) => {
  const build = (cls) => {
    const sub = cls ? skinFor(cls) : null;
    return sub
      ? buildDrawList(sub, {
          resIndex, skinFor,
          listItemsFor:
            effectiveListItemsFor,
          ...(intrinsicFor
            ? { intrinsicFor } : {}),
        }) : null;
  };
  return {
    recycle: build(
      recycleWinData
        ?.viewSkinClasses?.[0]),
    synthesis: build(
      recycleWinData
        ?.viewSkinClasses?.[1]) };
};
// 设置子页皮肤 (SetUpSkin EXML 不引用, 按
// viewSkinClass 从类名索引另建清单合并)
const settingSubSkin = settingData?.viewSkinClass
  ? skinFor(settingData.viewSkinClass) : null;
const buildSettingSub = (intrinsicFor = null) =>
  settingSubSkin ? buildDrawList(settingSubSkin, {
    resIndex, skinFor,
    listItemsFor: effectiveListItemsFor,
    ...(intrinsicFor ? { intrinsicFor } : {}),
  }) : null;
// 兵魂子视图皮肤 (Win EXML 不引用, 按
// viewSkinClass 从类名索引另建清单合并)
const soulSubSkin = soulData?.viewSkinClass
  ? skinFor(soulData.viewSkinClass) : null;
const buildSoulSub = (intrinsicFor = null) =>
  soulSubSkin ? buildDrawList(soulSubSkin, {
    resIndex, skinFor,
    listItemsFor: effectiveListItemsFor,
    ...(intrinsicFor ? { intrinsicFor } : {}),
  }) : null;
// 交易行子视图皮肤 (Win EXML 不引用, 按
// viewSkinClass 从类名索引另建清单合并)
const tradeSubSkin = tradeData?.viewSkinClass
  ? skinFor(tradeData.viewSkinClass) : null;
const buildTradeSub = (intrinsicFor = null) =>
  tradeSubSkin ? buildDrawList(tradeSubSkin, {
    resIndex, skinFor,
    listItemsFor: effectiveListItemsFor,
    ...(intrinsicFor ? { intrinsicFor } : {}),
  }) : null;
const probe = buildDrawList(skin,
  { resIndex, skinFor, listItemsFor: effectiveListItemsFor });
if (isMainBottom) {
  applyMainBottomButtonIcons(probe, { resIndex, playFunConfig });
}
if (achieveData) {
  applyAchievementSkinData(probe, achieveData, { resIndex });
}
if (detailData) applyAchievementDetailSkinData(probe, detailData);
if (mailData) applyMailSkinData(probe, mailData, { resIndex });
if (friendData) applyFriendSkinData(probe, friendData, { resIndex });
if (teamData) applyTeamSkinData(probe, teamData, { resIndex });
if (guildData) applyGuildSkinData(probe, guildData, { resIndex });
if (bagData) applyBagSkinData(probe, bagData, { resIndex });
if (warehouseData) {
  applyWarehouseSkinData(probe, warehouseData, { resIndex });
}
if (shopData) applyShopSkinData(probe, shopData, { resIndex });
if (roleData) applyRoleSkinData(probe, roleData, { resIndex });
if (titleData) applyTitleSkinData(probe, titleData, { resIndex });
if (strengthenData) {
  applyStrengthenSkinData(probe, strengthenData, { resIndex });
}
if (fashionData) {
  applyFashionSkinData(probe, fashionData, { resIndex });
}
if (blessData) {
  applyBlessSkinData(probe, blessData, { resIndex });
}
if (circleData) {
  applyCircleSkinData(probe, circleData, { resIndex });
}
if (meridianData) {
  applyMeridianSkinData(probe, meridianData, { resIndex });
}
if (skillData) {
  applySkillSkinData(probe, skillData, { resIndex });
}
if (ghostData) {
  applyGhostSkinData(probe, ghostData, { resIndex });
}
if (soulData) {
  applySoldierSoulSkinData(probe, soulData,
    { resIndex, subList: buildSoulSub() });
}
if (taskData) {
  applyTaskSkinData(probe, taskData, { resIndex });
}
if (settingData) {
  applySettingSkinData(probe, settingData,
    { resIndex, subList: buildSettingSub() });
}
if (chatData) {
  applyChatSkinData(probe, chatData, { resIndex });
}
if (bossData) {
  applyBossSkinData(probe, bossData, { resIndex });
}
if (dealsData) {
  applyPrivateDealsSkinData(probe, dealsData,
    { resIndex });
}
if (rolePetData) {
  applyRolePetSkinData(probe, rolePetData,
    { resIndex });
}
if (ruleData) {
  applyRuleSkinData(probe, ruleData);
}
if (fuliData) {
  applyFuli4366SkinData(probe, fuliData,
    { resIndex });
}
if (tradeData) {
  applyTradeLineSkinData(probe, tradeData,
    { resIndex, subList: buildTradeSub() });
}
if (fubenData) {
  applyFubenSkinData(probe, fubenData,
    { resIndex });
}
if (copiesData) {
  applyActivityCopiesSkinData(probe,
    copiesData, { resIndex });
}
if (worshipData) {
  applyWorshipSkinData(probe,
    worshipData, { resIndex });
}
if (rankData) {
  applyRankSkinData(probe,
    rankData, { resIndex });
}
if (flyData) {
  applyFlyShoesSkinData(probe,
    flyData, { resIndex });
}
if (cumulData) {
  applyCumulativeOnlineSkinData(probe,
    cumulData, { resIndex });
}
if (donationData) {
  applyDonationRankSkinData(probe,
    donationData, { resIndex });
}
if (firstChargeData) {
  applyFirstChargeSkinData(probe,
    firstChargeData, { resIndex });
}
if (secondChargeData) {
  applySecondChargeSkinData(probe,
    secondChargeData, { resIndex });
}
if (onlineRewardsData) {
  applyOnlineRewardsSkinData(probe,
    onlineRewardsData, { resIndex });
}
if (secretLandData) {
  applySecretLandSkinData(probe,
    secretLandData, { resIndex });
}
if (autoReviveData) {
  applyAutoReviveSkinData(probe,
    autoReviveData, { resIndex });
}
if (mapMaxData) {
  applyMapMaxSkinData(probe,
    mapMaxData, { resIndex });
}
if (mapMiniData) {
  applyMapMiniSkinData(probe,
    mapMiniData, { resIndex });
}
if (callData) {
  applyCallSkinData(probe,
    callData, { resIndex });
}
if (violentData) {
  applyViolentSkinData(probe,
    violentData, { resIndex });
}
if (bossBoxData) {
  applyBossBoxSkinData(probe,
    bossBoxData, { resIndex });
}
if (washRedData) {
  applyWashRedNameSkinData(probe,
    washRedData, { resIndex });
}
if (shabakData) {
  applyShabakRewardsSkinData(probe,
    shabakData, { resIndex });
}
if (npcData) {
  applyNpcSkinData(probe,
    npcData, { resIndex });
}
if (rechargeData) {
  applyRechargeSkinData(probe,
    rechargeData, { resIndex });
}
if (rechargeGameCatData) {
  applyRechargeGameCatSkinData(probe,
    rechargeGameCatData, { resIndex });
}
if (rechargeRequestData) {
  applyRechargeRequestSkinData(probe,
    rechargeRequestData, { resIndex });
}
if (recharge4366Data) {
  applyRecharge4366SkinData(probe,
    recharge4366Data, { resIndex });
}
if (rechargeQrCodeData) {
  applyRechargeQrCodeSkinData(probe,
    rechargeQrCodeData, { resIndex });
}
if (rechargeQqData) {
  applyRechargeQqSkinData(probe,
    rechargeQqData, { resIndex });
}
if (rechargeF1Data) {
  applyRechargeF1SkinData(probe,
    rechargeF1Data, { resIndex });
}
if (forgeData) {
  applyForgeSkinData(probe,
    forgeData, { resIndex });
}
if (forgeRecordData) {
  applyForgeRecordSkinData(probe,
    forgeRecordData, { resIndex });
}
if (forgeRecycleData) {
  applyForgeRecycleSkinData(probe,
    forgeRecycleData, { resIndex });
}
if (forgeRefiningData) {
  applyForgeRefiningSkinData(probe,
    forgeRefiningData, { resIndex });
}
if (forgeUpStarData) {
  applyForgeUpStarSkinData(probe,
    forgeUpStarData, { resIndex });
}
if (forgeSynthesisData) {
  applyForgeSynthesisSkinData(probe,
    forgeSynthesisData, { resIndex });
}
if (forgeWinData) {
  applyForgeWinSkinData(probe,
    forgeWinData,
    { resIndex,
      subList: buildForgeWinSub() });
}
if (baptismWinData) {
  applyBaptismWinSkinData(probe,
    baptismWinData,
    { resIndex,
      subList: buildBaptismWinSub() });
}
if (tipsSkillDescData) {
  applyTipsSkillDescSkinData(probe,
    tipsSkillDescData, { resIndex });
}
if (tipsMoneyData) {
  applyTipsMoneySkinData(probe,
    tipsMoneyData, { resIndex });
}
if (tipsBuffData) {
  applyTipsBuffSkinData(probe,
    tipsBuffData, { resIndex });
}
if (tipsDropData) {
  applyTipsDropSkinData(probe,
    tipsDropData, { resIndex });
}
if (tipsLookRewardsData) {
  applyTipsLookRewardsSkinData(probe,
    tipsLookRewardsData, { resIndex });
}
if (tipsSoldierSoulData) {
  applyTipsSoldierSoulSkinData(probe,
    tipsSoldierSoulData, { resIndex });
}
if (tipsActorData) {
  applyTipsActorSkinData(probe,
    tipsActorData, { resIndex });
}
if (tipsBossRefreshData) {
  applyTipsBossRefreshSkinData(probe,
    tipsBossRefreshData, { resIndex });
}
if (tipsUseItemData) {
  applyTipsUseItemSkinData(probe,
    tipsUseItemData, { resIndex });
}
if (tipsUseItem2Data) {
  applyTipsUseItem2SkinData(probe,
    tipsUseItem2Data, { resIndex });
}
if (tipsGoodEquipData) {
  applyTipsGoodEquipSkinData(probe,
    tipsGoodEquipData, { resIndex });
}
if (tipsEquipFashionData) {
  applyTipsEquipFashionSkinData(probe,
    tipsEquipFashionData, { resIndex });
}
if (tipsInsuffResourcesData) {
  applyTipsInsuffResourcesSkinData(probe,
    tipsInsuffResourcesData,
    { resIndex });
}
if (tipsEquipContrastData) {
  applyTipsEquipContrastSkinData(probe,
    tipsEquipContrastData,
    { resIndex });
}
if (tipsStarLevelData) {
  applyTipsStarLevelSkinData(probe,
    tipsStarLevelData,
    { resIndex });
}
if (tipsAttrItemData) {
  applyTipsAttrItemSkinData(probe,
    tipsAttrItemData,
    { resIndex });
}
if (tipsEquipData) {
  applyTipsEquipSkinData(probe,
    tipsEquipData,
    { resIndex });
}
if (getPropsData) {
  applyGetPropsSkinData(probe,
    getPropsData,
    { resIndex });
}
if (gaimItemData) {
  applyGaimItemSkinData(probe,
    gaimItemData,
    { resIndex });
}
if (giftSelectData) {
  applyGiftSelectSkinData(probe,
    giftSelectData,
    { resIndex });
}
if (giftShowData) {
  applyGiftShowSkinData(probe,
    giftShowData,
    { resIndex });
}
if (commonDialogData) {
  applyCommonDialogSkinData(probe,
    commonDialogData,
    { resIndex });
}
if (commonTarBtnData) {
  applyCommonTarBtnSkinData(probe,
    commonTarBtnData,
    { resIndex });
}
if (circleTipsData) {
  applyCircleTipsSkinData(probe,
    circleTipsData,
    { resIndex });
}
if (commonViewData) {
  applyCommonViewSkinData(probe,
    commonViewData,
    { resIndex });
}
if (versionUpdateData) {
  applyVersionUpdateSkinData(probe,
    versionUpdateData,
    { resIndex });
}
if (activityCommonData) {
  applyActivityCommonSkinData(probe,
    activityCommonData,
    { resIndex });
}
if (yyFuliData) {
  applyYyPlatformFuliSkinData(probe,
    yyFuliData,
    { resIndex });
}
if (yyWxGiftData) {
  applyYyWxGiftSkinData(probe,
    yyWxGiftData,
    { resIndex });
}
if (yyLobbyData) {
  applyYyLobbyPrivilegesSkinData(probe,
    yyLobbyData,
    { resIndex });
}
if (yyMemberData) {
  applyYyMemberSkinData(probe,
    yyMemberData,
    { resIndex });
}
if (yyChaoWanData) {
  applyYyChaoWanSkinData(probe,
    yyChaoWanData,
    { resIndex });
}
if (qqLobbyData) {
  applyQqLobbySkinData(probe,
    qqLobbyData,
    { resIndex });
}
if (fuli360Data) {
  applyFuli360SkinData(probe,
    fuli360Data,
    { resIndex,
      subList: buildFuli360Sub() });
}
if (fuli7gameData) {
  applyFuli7gameSkinData(probe,
    fuli7gameData,
    { resIndex,
      subList: buildFuli7gameSub() });
}
if (fuliSogouData) {
  applyFuliSogouSkinData(probe,
    fuliSogouData,
    { resIndex,
      subList: buildFuliSogouSub() });
}
if (fuliSogouMicroData) {
  applyFuliSogouMicroSkinData(probe,
    fuliSogouMicroData, { resIndex });
}
if (ku25SuperVipData) {
  applyKu25SuperVipSkinData(probe,
    ku25SuperVipData, { resIndex });
}
if (vipCodeData) {
  applyVipCodeSkinData(probe,
    vipCodeData, { resIndex });
}
if (qqVipFuLiData) {
  applyQqVipFuLiSkinData(probe,
    qqVipFuLiData,
    { resIndex,
      subList: buildQqVipCodeSub() });
}
if (recycleWinData) {
  applyRecycleWinSkinData(probe,
    recycleWinData,
    { resIndex,
      subLists: buildRecycleWinSubs() });
}
if (vipData) {
  if (vipCase === 2)
    applyVipGaimSkinData(probe,
      vipData, { resIndex });
  else applyVipSkinData(probe,
    vipData, { resIndex });
}

// 先无 intrinsic 展开一遍收集用到的图集, 再读 sheet JSON 帧尺寸
const sheetsNeeded = new Map(); // sheet名 -> url
for (const item of probe.items) {
  const r = item.image?.resolved;
  if (r?.kind === "sheet") sheetsNeeded.set(r.sheet, r.url);
  const byState = item.button?.inline?.byState ?? {};
  for (const s of Object.values(byState)) {
    if (s.resolved?.kind === "sheet") {
      sheetsNeeded.set(s.resolved.sheet, s.resolved.url);
    }
  }
}
const frameSizes = new Map(); // `${sheet}:${frame}` -> {width,height}
const frameRects = new Map(); // `${sheet}:${frame}` -> 完整帧 (九宫格用)
const sheetErrors = [];
for (const [sheet, url] of sheetsNeeded) {
  const file = join(webRoot, "resource_Publish", url.split("?")[0]);
  if (!existsSync(file)) { sheetErrors.push(`${sheet}: ${file} 不存在`); continue; }
  try {
    const { frames } = parseEgretSheet(JSON.parse(readFileSync(file, "utf8")));
    for (const f of frames.values()) {
      frameSizes.set(`${sheet}:${f.name}`,
        { width: f.sourceW, height: f.sourceH });
      frameRects.set(`${sheet}:${f.name}`, f);
    }
  } catch (err) {
    sheetErrors.push(`${sheet}: ${err.message}`);
  }
}

// 独立图片 (kind=image) 自然尺寸读文件头 (PNG/JPEG/GIF),
// 同旧 Egret 无显式宽高按纹理定矩形; 读不到记 null 不冒充
const imageSizes = new Map(); // url -> {width,height}|null
for (const item of probe.items) {
  const r = item.image?.resolved;
  if (r?.kind !== "image" || imageSizes.has(r.url)) continue;
  const file = join(webRoot, "resource_Publish", r.url.split("?")[0]);
  let size = null;
  if (existsSync(file)) {
    const fd = openSync(file, "r");
    try {
      const buf = Buffer.alloc(65536);
      const n = readSync(fd, buf, 0, buf.length, 0);
      size = imageSizeFromHeader(buf.subarray(0, n));
    } finally { closeSync(fd); }
  }
  imageSizes.set(r.url, size);
}
const intrinsicOf = (resolved) => resolved?.kind === "sheet"
  ? frameSizes.get(`${resolved.sheet}:${resolved.frame}`) ?? null
  : resolved?.kind === "image"
    ? imageSizes.get(resolved.url) ?? null : null;
const list = buildDrawList(skin, {
  resIndex,
  skinFor,
  listItemsFor: effectiveListItemsFor,
  intrinsicFor: (node, resolved) => intrinsicOf(resolved),
});
const iconStats = isMainBottom
  ? applyMainBottomButtonIcons(list, {
    resIndex,
    playFunConfig,
    intrinsicFor: (source, resolved) => intrinsicOf(resolved),
  })
  : null;
const listDataStats = sampleData
  ? applyMainBottomListData(list, { ...sampleData, resIndex })
  : null;
const achieveStats = achieveData
  ? applyAchievementSkinData(list, achieveData, { resIndex })
  : null;
const detailStats = detailData
  ? applyAchievementDetailSkinData(list, detailData) : null;
const mailStats = mailData
  ? applyMailSkinData(list, mailData, { resIndex }) : null;
const friendStats = friendData
  ? applyFriendSkinData(list, friendData, { resIndex }) : null;
const teamStats = teamData
  ? applyTeamSkinData(list, teamData, { resIndex }) : null;
const guildStats = guildData
  ? applyGuildSkinData(list, guildData, { resIndex }) : null;
const bagStats = bagData
  ? applyBagSkinData(list, bagData, { resIndex }) : null;
const warehouseStats = warehouseData
  ? applyWarehouseSkinData(list, warehouseData, { resIndex })
  : null;
const shopStats = shopData
  ? applyShopSkinData(list, shopData, { resIndex }) : null;
const roleStats = roleData
  ? applyRoleSkinData(list, roleData, { resIndex }) : null;
const titleStats = titleData
  ? applyTitleSkinData(list, titleData, { resIndex }) : null;
const strengthenStats = strengthenData
  ? applyStrengthenSkinData(list, strengthenData,
      { resIndex }) : null;
const fashionStats = fashionData
  ? applyFashionSkinData(list, fashionData,
      { resIndex }) : null;
const blessStats = blessData
  ? applyBlessSkinData(list, blessData,
      { resIndex }) : null;
const circleStats = circleData
  ? applyCircleSkinData(list, circleData,
      { resIndex }) : null;
const meridianStats = meridianData
  ? applyMeridianSkinData(list, meridianData,
      { resIndex }) : null;
const skillStats = skillData
  ? applySkillSkinData(list, skillData,
      { resIndex }) : null;
const ghostStats = ghostData
  ? applyGhostSkinData(list, ghostData,
      { resIndex }) : null;
const soulStats = soulData
  ? applySoldierSoulSkinData(list, soulData,
      { resIndex,
        subList: buildSoulSub(
          (node, resolved) =>
            intrinsicOf(resolved)) }) : null;
const taskStats = taskData
  ? applyTaskSkinData(list, taskData,
      { resIndex }) : null;
const chatStats = chatData
  ? applyChatSkinData(list, chatData,
      { resIndex }) : null;
const bossStats = bossData
  ? applyBossSkinData(list, bossData,
      { resIndex }) : null;
const dealsStats = dealsData
  ? applyPrivateDealsSkinData(list, dealsData,
      { resIndex }) : null;
const rolePetStats = rolePetData
  ? applyRolePetSkinData(list, rolePetData,
      { resIndex }) : null;
const ruleStats = ruleData
  ? applyRuleSkinData(list, ruleData) : null;
const fuliStats = fuliData
  ? applyFuli4366SkinData(list, fuliData,
      { resIndex }) : null;
const tradeStats = tradeData
  ? applyTradeLineSkinData(list, tradeData,
      { resIndex,
        subList: buildTradeSub(
          (node, resolved) =>
            intrinsicOf(resolved)) }) : null;
const fubenStats = fubenData
  ? applyFubenSkinData(list, fubenData,
      { resIndex }) : null;
const copiesStats = copiesData
  ? applyActivityCopiesSkinData(list,
      copiesData, { resIndex }) : null;
const worshipStats = worshipData
  ? applyWorshipSkinData(list,
      worshipData, { resIndex }) : null;
const rankStats = rankData
  ? applyRankSkinData(list,
      rankData, { resIndex }) : null;
const flyStats = flyData
  ? applyFlyShoesSkinData(list,
      flyData, { resIndex }) : null;
const cumulStats = cumulData
  ? applyCumulativeOnlineSkinData(list,
      cumulData, { resIndex }) : null;
const donationStats = donationData
  ? applyDonationRankSkinData(list,
      donationData, { resIndex }) : null;
const firstChargeStats = firstChargeData
  ? applyFirstChargeSkinData(list,
      firstChargeData, { resIndex }) : null;
const secondChargeStats = secondChargeData
  ? applySecondChargeSkinData(list,
      secondChargeData, { resIndex }) : null;
const onlineRewardsStats = onlineRewardsData
  ? applyOnlineRewardsSkinData(list,
      onlineRewardsData, { resIndex }) : null;
const secretLandStats = secretLandData
  ? applySecretLandSkinData(list,
      secretLandData, { resIndex }) : null;
const autoReviveStats = autoReviveData
  ? applyAutoReviveSkinData(list,
      autoReviveData, { resIndex }) : null;
const mapMaxStats = mapMaxData
  ? applyMapMaxSkinData(list,
      mapMaxData, { resIndex }) : null;
const mapMiniStats = mapMiniData
  ? applyMapMiniSkinData(list,
      mapMiniData, { resIndex }) : null;
const callStats = callData
  ? applyCallSkinData(list,
      callData, { resIndex }) : null;
const violentStats = violentData
  ? applyViolentSkinData(list,
      violentData, { resIndex }) : null;
const bossBoxStats = bossBoxData
  ? applyBossBoxSkinData(list,
      bossBoxData, { resIndex }) : null;
const washRedStats = washRedData
  ? applyWashRedNameSkinData(list,
      washRedData, { resIndex }) : null;
const shabakStats = shabakData
  ? applyShabakRewardsSkinData(list,
      shabakData, { resIndex }) : null;
const npcStats = npcData
  ? applyNpcSkinData(list,
      npcData, { resIndex }) : null;
const rechargeStats = rechargeData
  ? applyRechargeSkinData(list,
      rechargeData, { resIndex }) : null;
const rechargeGameCatStats =
  rechargeGameCatData
  ? applyRechargeGameCatSkinData(list,
      rechargeGameCatData,
      { resIndex }) : null;
const rechargeRequestStats =
  rechargeRequestData
  ? applyRechargeRequestSkinData(list,
      rechargeRequestData,
      { resIndex }) : null;
const recharge4366Stats =
  recharge4366Data
  ? applyRecharge4366SkinData(list,
      recharge4366Data,
      { resIndex }) : null;
const rechargeQrCodeStats =
  rechargeQrCodeData
  ? applyRechargeQrCodeSkinData(list,
      rechargeQrCodeData,
      { resIndex }) : null;
const rechargeQqStats = rechargeQqData
  ? applyRechargeQqSkinData(list,
      rechargeQqData,
      { resIndex }) : null;
const rechargeF1Stats = rechargeF1Data
  ? applyRechargeF1SkinData(list,
      rechargeF1Data,
      { resIndex }) : null;
const forgeStats = forgeData
  ? applyForgeSkinData(list,
      forgeData, { resIndex }) : null;
const forgeRecordStats = forgeRecordData
  ? applyForgeRecordSkinData(list,
      forgeRecordData,
      { resIndex }) : null;
const forgeRecycleStats = forgeRecycleData
  ? applyForgeRecycleSkinData(list,
      forgeRecycleData,
      { resIndex }) : null;
const forgeRefiningStats = forgeRefiningData
  ? applyForgeRefiningSkinData(list,
      forgeRefiningData,
      { resIndex }) : null;
const forgeUpStarStats = forgeUpStarData
  ? applyForgeUpStarSkinData(list,
      forgeUpStarData,
      { resIndex }) : null;
const forgeSynthesisStats = forgeSynthesisData
  ? applyForgeSynthesisSkinData(list,
      forgeSynthesisData,
      { resIndex }) : null;
const forgeWinStats = forgeWinData
  ? applyForgeWinSkinData(list,
      forgeWinData,
      { resIndex,
        subList: buildForgeWinSub(
          (node, resolved) =>
            intrinsicOf(resolved)) })
  : null;
const baptismWinStats = baptismWinData
  ? applyBaptismWinSkinData(list,
      baptismWinData,
      { resIndex,
        subList: buildBaptismWinSub(
          (node, resolved) =>
            intrinsicOf(resolved)) })
  : null;
const tipsSkillDescStats =
  tipsSkillDescData
  ? applyTipsSkillDescSkinData(list,
      tipsSkillDescData, { resIndex })
  : null;
const tipsMoneyStats = tipsMoneyData
  ? applyTipsMoneySkinData(list,
      tipsMoneyData, { resIndex })
  : null;
const tipsBuffStats = tipsBuffData
  ? applyTipsBuffSkinData(list,
      tipsBuffData, { resIndex })
  : null;
const tipsDropStats = tipsDropData
  ? applyTipsDropSkinData(list,
      tipsDropData, { resIndex })
  : null;
const tipsLookRewardsStats =
  tipsLookRewardsData
  ? applyTipsLookRewardsSkinData(list,
      tipsLookRewardsData, { resIndex })
  : null;
const tipsSoldierSoulStats =
  tipsSoldierSoulData
  ? applyTipsSoldierSoulSkinData(list,
      tipsSoldierSoulData, { resIndex })
  : null;
const tipsActorStats =
  tipsActorData
  ? applyTipsActorSkinData(list,
      tipsActorData, { resIndex })
  : null;
const tipsBossRefreshStats =
  tipsBossRefreshData
  ? applyTipsBossRefreshSkinData(list,
      tipsBossRefreshData, { resIndex })
  : null;
const tipsUseItemStats =
  tipsUseItemData
  ? applyTipsUseItemSkinData(list,
      tipsUseItemData, { resIndex })
  : null;
const tipsUseItem2Stats =
  tipsUseItem2Data
  ? applyTipsUseItem2SkinData(list,
      tipsUseItem2Data, { resIndex })
  : null;
const tipsGoodEquipStats =
  tipsGoodEquipData
  ? applyTipsGoodEquipSkinData(list,
      tipsGoodEquipData, { resIndex })
  : null;
const tipsEquipFashionStats =
  tipsEquipFashionData
  ? applyTipsEquipFashionSkinData(list,
      tipsEquipFashionData, { resIndex })
  : null;
const tipsInsuffResourcesStats =
  tipsInsuffResourcesData
  ? applyTipsInsuffResourcesSkinData(list,
      tipsInsuffResourcesData,
      { resIndex })
  : null;
const tipsEquipContrastStats =
  tipsEquipContrastData
  ? applyTipsEquipContrastSkinData(list,
      tipsEquipContrastData,
      { resIndex })
  : null;
const tipsStarLevelStats =
  tipsStarLevelData
  ? applyTipsStarLevelSkinData(list,
      tipsStarLevelData,
      { resIndex })
  : null;
const tipsAttrItemStats =
  tipsAttrItemData
  ? applyTipsAttrItemSkinData(list,
      tipsAttrItemData,
      { resIndex })
  : null;
const tipsEquipStats =
  tipsEquipData
  ? applyTipsEquipSkinData(list,
      tipsEquipData,
      { resIndex })
  : null;
const getPropsStats =
  getPropsData
  ? applyGetPropsSkinData(list,
      getPropsData,
      { resIndex })
  : null;
const gaimItemStats =
  gaimItemData
  ? applyGaimItemSkinData(list,
      gaimItemData,
      { resIndex })
  : null;
const giftSelectStats =
  giftSelectData
  ? applyGiftSelectSkinData(list,
      giftSelectData,
      { resIndex })
  : null;
const giftShowStats =
  giftShowData
  ? applyGiftShowSkinData(list,
      giftShowData,
      { resIndex })
  : null;
const commonDialogStats =
  commonDialogData
  ? applyCommonDialogSkinData(list,
      commonDialogData,
      { resIndex })
  : null;
const commonTarBtnStats =
  commonTarBtnData
  ? applyCommonTarBtnSkinData(list,
      commonTarBtnData,
      { resIndex })
  : null;
const circleTipsStats =
  circleTipsData
  ? applyCircleTipsSkinData(list,
      circleTipsData,
      { resIndex })
  : null;
const commonViewStats =
  commonViewData
  ? applyCommonViewSkinData(list,
      commonViewData,
      { resIndex })
  : null;
const versionUpdateStats =
  versionUpdateData
  ? applyVersionUpdateSkinData(list,
      versionUpdateData,
      { resIndex })
  : null;
const activityCommonStats =
  activityCommonData
  ? applyActivityCommonSkinData(list,
      activityCommonData,
      { resIndex })
  : null;
const yyFuliStats = yyFuliData
  ? applyYyPlatformFuliSkinData(list,
      yyFuliData,
      { resIndex })
  : null;
const yyWxGiftStats = yyWxGiftData
  ? applyYyWxGiftSkinData(list,
      yyWxGiftData,
      { resIndex })
  : null;
const yyLobbyStats = yyLobbyData
  ? applyYyLobbyPrivilegesSkinData(list,
      yyLobbyData,
      { resIndex })
  : null;
const yyMemberStats = yyMemberData
  ? applyYyMemberSkinData(list,
      yyMemberData,
      { resIndex })
  : null;
const yyChaoWanStats = yyChaoWanData
  ? applyYyChaoWanSkinData(list,
      yyChaoWanData,
      { resIndex })
  : null;
const qqLobbyStats = qqLobbyData
  ? applyQqLobbySkinData(list,
      qqLobbyData,
      { resIndex })
  : null;
const fuli360Stats = fuli360Data
  ? applyFuli360SkinData(list,
      fuli360Data,
      { resIndex,
        subList: buildFuli360Sub(
          (node, resolved) =>
            intrinsicOf(resolved)) })
  : null;
const fuli7gameStats = fuli7gameData
  ? applyFuli7gameSkinData(list,
      fuli7gameData,
      { resIndex,
        subList: buildFuli7gameSub(
          (node, resolved) =>
            intrinsicOf(resolved)) })
  : null;
const fuliSogouStats = fuliSogouData
  ? applyFuliSogouSkinData(list,
      fuliSogouData,
      { resIndex,
        subList: buildFuliSogouSub(
          (node, resolved) =>
            intrinsicOf(resolved)) })
  : null;
const fuliSogouMicroStats
  = fuliSogouMicroData
  ? applyFuliSogouMicroSkinData(list,
      fuliSogouMicroData, { resIndex })
  : null;
const ku25SuperVipStats
  = ku25SuperVipData
  ? applyKu25SuperVipSkinData(list,
      ku25SuperVipData, { resIndex })
  : null;
const vipCodeStats
  = vipCodeData
  ? applyVipCodeSkinData(list,
      vipCodeData, { resIndex })
  : null;
const qqVipFuLiStats = qqVipFuLiData
  ? applyQqVipFuLiSkinData(list,
      qqVipFuLiData,
      { resIndex,
        subList: buildQqVipCodeSub(
          (node, resolved) =>
            intrinsicOf(resolved)) })
  : null;
const recycleWinStats = recycleWinData
  ? applyRecycleWinSkinData(list,
      recycleWinData,
      { resIndex,
        subLists: buildRecycleWinSubs(
          (node, resolved) =>
            intrinsicOf(resolved)) })
  : null;
const vipStats = vipData
  ? (vipCase === 2
      ? applyVipGaimSkinData(list,
          vipData, { resIndex })
      : applyVipSkinData(list,
          vipData, { resIndex }))
  : null;
const settingStats = settingData
  ? applySettingSkinData(list, settingData,
      { resIndex,
        subList: buildSettingSub(
          (node, resolved) =>
            intrinsicOf(resolved)) }) : null;
// 赋值后 Label 重测 (与切片覆盖层同口径; Node 无 canvas 估算)
const labelRemeasure = (sampleData || achieveData || detailData
  || mailData || friendData || teamData || guildData
  || bagData || warehouseData || shopData
  || roleData || titleData || strengthenData
  || fashionData || blessData || circleData
  || meridianData || skillData || ghostData
  || soulData || taskData || settingData
  || chatData || bossData || dealsData
  || rolePetData || ruleData || fuliData
  || tradeData || fubenData
  || copiesData || worshipData
  || rankData || flyData
  || vipData || cumulData
  || donationData || firstChargeData
  || secondChargeData
  || onlineRewardsData
  || secretLandData
  || autoReviveData
  || mapMaxData
  || mapMiniData
  || callData
  || violentData || bossBoxData
  || washRedData || shabakData
  || npcData || rechargeData
  || rechargeGameCatData
  || rechargeRequestData
  || recharge4366Data
  || rechargeQrCodeData
  || rechargeQqData
  || rechargeF1Data
  || forgeData
  || forgeRecordData
  || forgeRecycleData
  || forgeRefiningData
  || forgeUpStarData
  || forgeSynthesisData
  || forgeWinData
  || baptismWinData
  || recycleWinData
  || tipsSkillDescData
  || tipsMoneyData
  || tipsBuffData
  || tipsDropData
  || tipsLookRewardsData
  || tipsSoldierSoulData)
  ? remeasureAssignedLabels(list, {}) : null;
// 赋值换图后 Image 重测 (与切片覆盖层同口径)
const imageRemeasure = (sampleData || achieveData || detailData
  || mailData || friendData || teamData || guildData
  || bagData || warehouseData || shopData
  || roleData || titleData || strengthenData
  || fashionData || blessData || circleData
  || meridianData || skillData || ghostData
  || soulData || taskData || settingData
  || chatData || bossData || dealsData
  || rolePetData || ruleData || fuliData
  || tradeData || fubenData
  || copiesData || worshipData
  || rankData || flyData
  || vipData || cumulData
  || donationData || firstChargeData
  || secondChargeData
  || onlineRewardsData
  || secretLandData
  || autoReviveData
  || mapMaxData
  || mapMiniData
  || callData
  || violentData || bossBoxData
  || washRedData || shabakData
  || npcData || rechargeData
  || rechargeGameCatData
  || rechargeRequestData
  || recharge4366Data
  || rechargeQrCodeData
  || forgeData
  || forgeRecordData
  || forgeRecycleData
  || forgeRefiningData
  || forgeUpStarData
  || forgeSynthesisData
  || forgeWinData
  || baptismWinData
  || recycleWinData
  || tipsSkillDescData
  || tipsMoneyData
  || tipsBuffData
  || tipsDropData
  || tipsLookRewardsData
  || tipsSoldierSoulData)
  ? remeasureAssignedImages(list, {
      intrinsicFor: (source, resolved) => intrinsicOf(resolved),
    }) : null;
if (imageRemeasure) {
  console.log(`Image赋值重测: 已赋值 ${imageRemeasure.assigned}`
    + ` 改尺寸 ${imageRemeasure.resized}`
    + ` 布局排布跳过 ${imageRemeasure.layoutSkipped}`
    + ` 显式尺寸保留 ${imageRemeasure.explicitKept}`
    + ` intrinsic未知 ${imageRemeasure.unknown}`
    + ` 独立图尺寸 ${[...imageSizes.values()].filter(Boolean).length}`
    + `/${imageSizes.size}`);}
const s = summarizeDrawList(list);
if (labelRemeasure) {
  console.log(`Label赋值重测: 已赋值 ${labelRemeasure.assigned}`
    + ` 重测 ${labelRemeasure.remeasured}`
    + ` 改尺寸 ${labelRemeasure.resized}`
    + ` 布局排布跳过 ${labelRemeasure.layoutSkipped}`
    + ` 显式尺寸保留 ${labelRemeasure.explicitKept}`);
}
console.log(`皮肤 ${skinRel} class=${list.className} 设计 ${list.design.width}x${list.design.height} 状态 ${list.state ?? "(无)"}`);
console.log(`节点 ${s.nodes}, 标签:`, Object.entries(s.byTag)
  .sort((a, b) => b[1] - a[1]).map(([t, c]) => `${t}:${c}`).join(" "));
console.log(`Image ${s.images}: source 命中 ${s.sourceHit}, 缺失 ${s.sourceMissing}, 空串占位 ${s.sourceEmpty}`);
console.log(`sizeKnown=false ${s.sizeUnknown}, 容器自动测量 ${s.measured}, 不可见(含祖先) ${s.invisible}, 矩形越界 ${s.outOfBounds}, 绑定表达式 ${s.bindings}`);
console.log(`布局容器 ${s.layoutContainers}, 布局排布子节点 ${s.layoutPlaced}`);
console.log(`List/TabBar ${s.lists} (无数据 ${s.listsNoData}, 展开项 ${s.listItems}), Scroller ${s.scrollers}, 带 clip 节点 ${s.clipped} (部分裁剪 ${s.clippedPartial}, 完全裁掉 ${s.clippedFully})`);
for (const i of list.items.filter((x) => x.list || x.scroller)) {
  console.log(i.list
    ? `  LIST ${i.path} renderer=${i.list.itemRendererSkinName} items=${i.list.itemCount} content=${i.list.contentWidth}x${i.list.contentHeight} rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)} ${Math.round(i.rect.width)}x${Math.round(i.rect.height)} sizeKnown=${i.sizeKnown}`
    : `  SCROLLER ${i.path} H=${i.scroller.scrollPolicyH} V=${i.scroller.scrollPolicyV} viewport=${i.scroller.viewportTag}#${i.scroller.viewportId} rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)} ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
}
console.log(`Label ${s.labels}: 文本测宽 ${s.labelMeasured}`
  + ` (估算 ${s.labelEstimated}, Node 无 canvas), 宽未知 ${s.labelUnknown}`
  + ` (空文本/绑定)`);
for (const i of list.items.filter((x) => x.label?.measured?.width)) {
  console.log(`  LABEL ${i.path} "${i.label.text}" size=${i.label.size}`
    + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
    + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`
    + ` 行=${i.label.measured.lineCount}`
    + `${i.label.measured.widthConstraint !== null
      ? ` 约束=${i.label.measured.widthConstraint}` : ""}`);
}
// 九宫格核对: 与切片覆盖层同口径 (可见+图集帧+矩形>0 才切)
let s9Cut = 0, s9Fallback = 0, s9Stretched = 0, s9Slices = 0;
for (const i of list.items) {
  const grid = i.image?.scale9Grid;
  if (!grid || !i.renderable || !i.effectiveVisible
      || !(i.rect.width > 0) || !(i.rect.height > 0)) continue;
  const r = i.image.resolved;
  if (!r) continue; // 空 source 运行时占位, 切片层不渲染
  const frame = r?.kind === "sheet"
    ? frameRects.get(`${r.sheet}:${r.frame}`) : null;
  const cut = grid.valid && frame
    ? scale9Slices(grid, frame, i.rect) : null;
  if (cut?.fallback) s9Fallback++;
  else if (cut) { s9Cut++; s9Slices += cut.slices.length; }
  else s9Stretched++;
}
console.log(`九宫格 scale9Grid ${s.scale9} (无效 ${s.scale9Invalid}):`
  + ` 可见可切 ${s9Cut} 共 ${s9Slices} 片, 回退整图 ${s9Fallback},`
  + ` 整图拉伸 ${s9Stretched}`);
for (const i of list.items.filter((x) => x.layout)) {
  console.log(`  LAYOUT ${i.path} ${i.layout.type} placed=${i.layout.placed}`
    + ` rect ${i.rect.x},${i.rect.y} ${i.rect.width}x${i.rect.height}`);
}
for (const id of ["friendsButton", "mailButton", "teamButton", "flyButton",
  "privateDealsButton", "tradeLineWinButton", "rankBtn", "settingBtn"]) {
  const i = list.items.find((x) => x.id === id);
  if (i) console.log(`  BTN ${id} rect ${i.rect.x},${i.rect.y}`
    + ` ${i.rect.width}x${i.rect.height} layoutPlaced=${i.layoutPlaced}`);
}
console.log(`Button ${s.buttons} (内联皮肤 ${s.inlineButtons}), skinName 引用 ${s.skinRefs}: 展开 ${s.skinExpanded}, 缺失 ${s.skinMissing}, 成环/超深 ${s.skinCycle} (类名索引 ${skinFiles.size} 个)`);
if (iconStats) {
  console.log(`主按钮运行时换图: 应用 ${iconStats.applied}/${iconStats.buttons}`
    + ` (lab ${iconStats.labApplied}, 条件项含在内), 图集命中`
    + ` ${iconStats.sourceHit}, 未命中 ${iconStats.sourceMissing},`
    + ` 宿主缺失 ${iconStats.hostMissing.length},`
    + ` iconDisplay缺失 ${iconStats.iconDisplayMissing.length},`
    + ` PlayFunConfig行缺失 ${iconStats.configMissing.length}`
    + (playFunConfig ? "" : " (config.xml 未加载, 未核对)"));
  for (const d of iconStats.details) {
    console.log(`  ICON ${d.id} configid=${d.configid}`
      + `${d.conditional ? " (条件)" : ""} ${d.from} -> ${d.to}`
      + `${d.labTo ? ` lab ${d.labFrom} -> ${d.labTo}` : ""}`
      + ` ${d.resolved ? `命中 ${d.resolved.sheet}` : "未命中"}`
      + ` rect ${d.rect.x},${d.rect.y} ${d.rect.width}x${d.rect.height}`);
  }
}
for (const i of list.items.filter((x) => x.skinRef?.status === "missing")) {
  console.log(`  SKIN MISSING ${i.path} skinName=${i.skinRef.className}`);
}
if (listDataStats) {
  const bd = sampleData.buffData;
  console.log(`列表数据样本: buffList ${bd.buffList.length} 项`
    + ` [${bd.buffList.map((b) =>
      `${b.id}/show${b.iconshow}/${b.imageSource}`).join(" ")}]`
    + ` buffList1 ${bd.buffList1.length} 项 savior ${bd.savior?.id}`
    + ` 不显示 ${bd.notShown} 缺行 ${bd.missingConf.length}`);
  console.log(`列表赋值: buff项 ${listDataStats.buffItems}`
    + ` attack项 ${listDataStats.attackItems}`
    + ` source命中 ${listDataStats.sourceHit}`
    + ` 未命中 ${listDataStats.sourceMissing}`
    + ` savior可见 ${listDataStats.saviorVisible}`
    + ` attackGroup可见 ${listDataStats.attackGroupVisible}`
    + ` 宿主缺失 ${listDataStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (achieveStats) {
  const ad = achieveData;
  console.log(`成就样本: 页签 ${ad.pages.length}`
    + ` [${ad.pages.map((p) => `${p.id}:${p.page}/red${p.red}`)
      .join(" ")}]`
    + ` 成就项 ${ad.achieveItems.length}`
    + ` [${ad.achieveItems.map((i) =>
      `${i.id}/state${i.nSate}/${i.progressText}`).join(" ")}]`
    + ` 缺配置行 ${ad.missingConf}`
    + ` 勋章 level=${ad.medal?.level}`
    + ` cur=${ad.medal?.lbCurItem} next=${ad.medal?.lbNextItem}`
    + ` needitem ${ad.medal?.needItems.length}`
    + ` 条件行 ${ad.medal?.upConditions.length}`
    + ` (条目/红点/勋章/玩家值/属性串为合成, 配置为真实表)`);
  console.log(`成就赋值: tab项 ${achieveStats.tabItems}`
    + ` 页签项 ${achieveStats.pageItems}`
    + ` 成就项 ${achieveStats.achieveItems}`
    + ` 属性项 cur${achieveStats.curAttribItems}`
    + `/next${achieveStats.nextAttribItems}`
    + ` 条件项 ${achieveStats.upItems}`
    + ` 消耗项 ${achieveStats.needItems}`
    + ` 红点亮 ${achieveStats.redDots}`
    + ` 赋值source命中 ${achieveStats.sourceHit}`
    + ` 未命中 ${achieveStats.sourceMissing}`
    + ` gp可见 ${achieveStats.gpVisible}`
    + ` 标题${achieveStats.titleAssigned ? `「${ad.title}」已赋值` : "未赋值"}`
    + ` 宿主缺失 ${achieveStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (detailStats) {
  console.log(`奖励弹窗样本: 全表 ${detailAudit.rows} 行 award`
    + ` ${detailAudit.awardRows} 项 拼名缺失 ${detailAudit.missingNames};`
    + ` 喂页${detailAudit.page} id${detailAudit.id}`
    + ` lbDetail="${detailData.lbDetail}"`
    + ` award [${detailData.awardItems.map((a) => a.lbGift).join(" ")}]`);
  console.log(`奖励弹窗赋值: gift项 ${detailStats.giftItems}`
    + ` 缺名 ${detailStats.missingNames}`
    + ` 宿主缺失 ${detailStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (mailStats) {
  const md = mailData;
  console.log(`邮件样本: 邮件 ${md.items.length} 封`
    + ` [${md.items.map((i) =>
      `${i.id}/status${i.status}/${i.stateText}`
      + `/附件${i.attachCount}`).join(" ")}]`
    + ` 选中 ${md.selectedId} 底部 ${md.bottom.countText}`
    + ` 未读${md.bottom.noReadText} 未领${md.bottom.noGetText}`
    + ` 无附件${md.bottom.noComText}`
    + ` 附件配置 StdItems ${md.sampleConf.itemA}/${md.sampleConf.itemB}`
    + ` NumericalIcon键 ${md.sampleConf.numKeys.join("/")}`
    + ` (邮件条目为合成, 配置为真实表)`);
  console.log(`邮件赋值: 列表项 ${mailStats.mailItems}`
    + ` 红点 ${mailStats.redDots}`
    + ` 附件格 ${mailStats.attachSlots}`
    + ` 缺配置行 ${mailStats.slotMissingConf}`
    + ` 溢出附件 ${mailStats.overflowAttach}`
    + ` 赋值source命中 ${mailStats.sourceHit}`
    + ` 未命中 ${mailStats.sourceMissing}`
    + ` 标题${mailStats.titleAssigned ? `「${md.title}」已赋值` : "未赋值"}`
    + ` 详情${mailStats.detailVisible ? "显" : "隐"}`
    + ` 领取钮${mailStats.btnGetAttachVisible ? "显" : "隐"}`
    + ` 宿主缺失 ${mailStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (friendStats) {
  const fd = friendData;
  console.log(`好友样本: 页签 ${fd.tabIndex}`
    + ` 六列表计数 [${fd.counts.join("/")}]`
    + ` 本页项 ${fd.items.length}`
    + ` [${fd.items.map((i) =>
      `${i.roleId}/type${i.type}/gp${i.gp}`
      + `${i.online ? "/在线" : "/离线"}`
      + `${i.selected ? "/选中" : ""}`).join(" ")}]`
    + ` 数量组${fd.numGrpVisible
      ? `显 ${fd.friendNumText} ${fd.onlineNumText}` : "隐"}`
    + ` 空提示${fd.emptyTipsVisible ? "显" : "隐"}`
    + ` 场景样本 ${fd.sampleScene} 缺场景行 ${fd.missingScene}`
    + ` (条目为合成, Scenes 为真实表)`);
  console.log(`好友赋值: 页签项 ${friendStats.tabItems}`
    + ` 列表项 ${friendStats.friendItems}`
    + ` 赋值source命中 ${friendStats.sourceHit}`
    + ` 未命中 ${friendStats.sourceMissing}`
    + ` 标题${friendStats.titleAssigned
      ? `「${fd.title}」已赋值` : "未赋值"}`
    + ` 宿主缺失 ${friendStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (teamStats) {
  const td = teamData;
  console.log(`组队样本: 页签 ${td.tabIndex}`
    + ` 四列表计数 [${td.counts.join("/")}]`
    + ` 本页项 ${td.items.length}`
    + ` [${td.items.map((i) =>
      `${i.roleId}/type${i.type}`
      + `${i.captain ? "/队长" : ""}`
      + `${i.online ? "/在线" : "/离线"}`
      + `${i.selected ? "/选中" : ""}`).join(" ")}]`
    + ` 表头[${td.header.join("/")}]`
    + ` 空提示${td.emptyTipsVisible ? "显" : "隐"}`
    + ` 允许组队${td.autoTeamSelected ? "勾选" : "未勾选"}`
    + ` 场景样本 ${td.sampleScene} 缺场景行 ${td.missingScene}`
    + ` 缺guildName ${td.missingGuildName}`
    + ` (条目为合成, Scenes 为真实表)`);
  console.log(`组队赋值: 页签项 ${teamStats.tabItems}`
    + ` 列表项 ${teamStats.teamItems}`
    + ` 赋值source命中 ${teamStats.sourceHit}`
    + ` 未命中 ${teamStats.sourceMissing}`
    + ` 标题${teamStats.titleAssigned
      ? `「${td.title}」已赋值` : "未赋值"}`
    + ` confirmTeamCB${teamStats.confirmTeamHostMissing
      ? "皮肤无节点" : "有节点"}`
    + ` 宿主缺失 ${teamStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (guildStats) {
  const gd = guildData;
  console.log(`行会样本: 页签 ${gd.tabIndex}`
    + ` 计数 成员${gd.counts.members}/申请${gd.counts.applications}`
    + `/行会${gd.counts.guilds}/日志${gd.counts.logs}`
    + ` 建筑[${gd.builds.map((b) =>
      `${b.level}级/cost${b.cost}`).join(" ")}]`
    + ` 红点[${gd.optTabs.map((t) => t.red).join("/")}]`
    + ` 贡献${gd.devoteAssigned ? gd.myDevote : "未赋值"}`
    + ` 商店${gd.shopAssigned ? "已赋值" : "未赋值(未核)"}`
    + ` 缺建筑${gd.missingBuilds} 缺建筑配置${gd.missingBuildConf}`
    + ` 缺日志配置${gd.missingLogConf}`
    + ` (条目为合成, GuildBuild/GuildLog/GuildConfig 为真实表)`);
  console.log(`行会赋值: 页签项 ${guildStats.optTabItems}`
    + ` 成员项 ${guildStats.memberItems}`
    + ` 申请项 ${guildStats.applyItems}`
    + ` 行会项 ${guildStats.guildItems}`
    + ` 日志项 ${guildStats.logItems}`
    + ` 赋值source命中 ${guildStats.sourceHit}`
    + ` 未命中 ${guildStats.sourceMissing}`
    + ` 标题${guildStats.titleAssigned
      ? `「${gd.title}」已赋值` : "未赋值"}`
    + ` 信息${guildStats.infoAssigned ? "已赋值" : "未赋值"}`
    + ` 宿主缺失 ${guildStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (bagStats) {
  const bd = bagData;
  console.log(`背包样本: 页签 ${bd.tabIndex}`
    + ` 三列表计数 [${bd.counts.join("/")}]`
    + ` 格子 总${bd.totalCells}/可视${bd.visibleCells}`
    + ` 容量 ${bd.capacityText}`
    + ` 页签红点 [${bd.tabReds.map((r) => r.value).join("/")}]`
    + ` 货币 [${bd.moneyLabels.map((m) => m.text).join("/")}]`
    + ` 滑杆组${bd.sildVisible ? "显" : "隐"}`
    + ` 缺配置行 ${bd.missingConf} 特效格 ${bd.effCells}`
    + ` 样本行 ${bd.sampleConf
      ? JSON.stringify(bd.sampleConf) : "空"}`
    + ` (条目/货币/红点条件命中为合成, StdItems 为真实表)`);
  console.log(`背包赋值: 页签项 ${bagStats.tabItems}`
    + ` 格子 ${bagStats.bagCells}`
    + ` 格图 ${bagStats.cellImages}`
    + ` 赋值source命中 ${bagStats.sourceHit}`
    + ` 未命中 ${bagStats.sourceMissing}`
    + ` 标题${bagStats.titleAssigned
      ? `「${bd.title}」已赋值` : "未赋值"}`
    + ` 标题可见 ${bagStats.titleVisible}`
    + ` 红点未知 ${bagStats.redUnknown}`
    + ` 锁未知 ${bagStats.lockUnknown}`
    + ` 升箭头未知 ${bagStats.ascensionUnknown}`
    + ` 宿主缺失 ${bagStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (warehouseStats) {
  const wd = warehouseData;
  console.log(`仓库样本: 页签 ${wd.tabIndex}`
    + ` 五页签计数 [${wd.tabCounts.join("/")}]`
    + ` 格子 ${wd.cells.length} filled ${wd.filledCells}`
    + ` 锁格 ${wd.lockedCells} 可用格 ${wd.haveGezi}`
    + ` (vipLv ${wd.vipLv})`
    + ` 缺配置行 ${wd.missingConf} 特效格 ${wd.effCells}`
    + ` 样本行 ${wd.sampleConf
      ? JSON.stringify(wd.sampleConf) : "空"}`
    + ` (条目/vipLv 为合成, StdItems/WarehouseConfig`
    + ` 为真实表)`);
  console.log(`仓库赋值: 页签项 ${warehouseStats.tabItems}`
    + ` 格子 ${warehouseStats.warehouseCells}`
    + ` 格图 ${warehouseStats.cellImages}`
    + ` 赋值source命中 ${warehouseStats.sourceHit}`
    + ` 未命中 ${warehouseStats.sourceMissing}`
    + ` 标题${warehouseStats.titleAssigned
      ? "已赋值" : "无赋值(旧无setTitle)"}`
    + ` 锁未知 ${warehouseStats.lockUnknown}`
    + ` 升箭头未知 ${warehouseStats.ascensionUnknown}`
    + ` 宿主缺失 ${warehouseStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (shopStats) {
  const sd = shopData;
  console.log(`商店样本: type ${sd.shopType}`
    + ` 页签下标 ${sd.tabIndex} Tabshop ${sd.tab}`
    + ` 商品 ${sd.items.length}`
    + ` [${sd.items.map((i) =>
      `${i.shopId}/${i.name}/hot${i.hot.value ?? "未赋"}`
      + `/${i.hot.state}`).join(" ")}]`
    + ` 货币栏 [${sd.moneyPanels.map((m) =>
      `${m.type}:${m.countText}`).join("/")}]`
    + ` 兑换${sd.exchangeVisible ? `显「${sd.exchangeLabel}」` : "隐"}`
    + ` 缺配置行 ${sd.missingConf} 缺商品行 ${sd.missingGoods}`
    + ` 样本行 ${sd.sampleConf
      ? JSON.stringify(sd.sampleConf) : "空"}`
    + ` (条目热卖/限购/货币为合成, Shop 四表为真实表)`);
  console.log(`商店赋值: 页签项 ${shopStats.tabItems}`
    + ` 商品项 ${shopStats.shopItems}`
    + ` hot项 ${shopStats.hotItems}`
    + ` buyBtn项 ${shopStats.buyBtnItems}`
    + ` 货币栏 ${shopStats.moneyPanels}`
    + ` 合成图 ${shopStats.synthImages}`
    + ` 赋值source命中 ${shopStats.sourceHit}`
    + ` 未命中 ${shopStats.sourceMissing}`
    + ` 标题${shopStats.titleAssigned
      ? `「${sd.title}」已赋值` : "未赋值"}`
    + ` banner${shopStats.bannerVisible ? "显" : "隐"}`
    + ` 宿主缺失 ${shopStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (roleStats) {
  const rd = roleData;
  const ep = rd.equipPanel, ap = rd.attrPanel;
  console.log(`角色样本: main ${rd.main} panelId ${rd.panelId}`
    + ` 标题「${rd.title}」 页签 ${rd.tabs.length}`
    + ` [${rd.tabs.map((t) =>
      `${t.id}${t.selected ? "*" : ""}`).join("/")}]`
    + ` 子按钮 ${rd.subBtns.length}`
    + ` [${rd.subBtns.map((b) =>
      `${b.btnId}:${b.state}`).join("/")}]`
    + ` job「${ep?.jobText}」 guild「${ep?.guildText}」`
    + ` gz ${ep?.gzSource} 内功${ep?.neiGongVisible
      ? "显" : "隐"} ng页签 ${ep?.ngTabs.length}`
    + ` 装备格穿 ${ep?.slots.filter((x) =>
      !x.empty).length}/12 跳过 ${ep?.skippedEquips}`
    + ` 缺行 ${ep?.missingConf} 特效格 ${ep?.effSlots}`
    + ` 模型 cloth ${ep?.model.clothSource}`
    + ` arm ${ep?.model.armSource}`
    + ` helmet ${ep?.model.helmetSource}`
    + ` 属性行 ${ap?.attrRows.length}`
    + ` [${ap?.attrRows.slice(0, 3).map((r) =>
      `${r.name}=${r.valueText}`).join(" ")}]`
    + ` 状态行 ${ap?.stateRows.length}`
    + ` 未赋值 ${ap?.stateUnassigned}`
    + ` 样本行 ${rd.sampleConf
      ? JSON.stringify(rd.sampleConf) : "空"}`
    + ` (属性/装备为合成, SystemOpen/HumanAttr/`
    + `StdItems 为真实表)`);
  console.log(`角色赋值: 页签项 ${roleStats.tabItems}`
    + ` 子按钮项 ${roleStats.subBtnItems}`
    + ` 装备格 ${roleStats.slotItems}`
    + ` 属性项 ${roleStats.attrItems}`
    + ` 状态项 ${roleStats.stateItems}`
    + ` 合成图 ${roleStats.synthImages}`
    + ` 合成标签 ${roleStats.synthLabels}`
    + ` 合成组 ${roleStats.synthGroups}`
    + ` 赋值source命中 ${roleStats.sourceHit}`
    + ` 未命中 ${roleStats.sourceMissing}`
    + ` 标题${roleStats.titleAssigned
      ? `「${rd.title}」已赋值` : "未赋值"}`
    + ` 宿主缺失 ${roleStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (titleStats) {
  const td = titleData;
  console.log(`称号样本: track ${td.track}`
    + ` loaded ${td.loaded} 条目 ${td.entryCount}`
    + ` 建项 ${td.itemCount} 佩戴 ${td.wornId}`
    + ` 展开 ${td.expandedCount} 勾选 ${td.revealedCount}`
    + ` 特效 ${td.effectCount} 属性行 ${td.attrLineCount}`
    + ` 缺行 ${td.missingConf} 截断 ${td.truncated}`
    + ` 暂无称号${td.noTitleVisible ? "显" : "隐"}`
    + ` 样本行 ${td.sampleConf
      ? JSON.stringify(td.sampleConf) : "空"}`
    + ` [${td.items.map((i) =>
      `${i.titleId}:${i.validityText}`).join(" ")}]`
    + ` (条目/timer 合成, TitleConfig/`
    + `CustomisedTitleConfig 为真实表)`);
  console.log(`称号赋值: 称号项 ${titleStats.titleItems}`
    + ` 属性项 ${titleStats.attrItems}`
    + ` 特效项 ${titleStats.effectItems}`
    + ` 合成图 ${titleStats.synthImages}`
    + ` 合成标签 ${titleStats.synthLabels}`
    + ` 合成组 ${titleStats.synthGroups}`
    + ` 赋值source命中 ${titleStats.sourceHit}`
    + ` 未命中 ${titleStats.sourceMissing}`
    + ` 宿主缺失 ${titleStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (strengthenStats) {
  const sd = strengthenData;
  console.log(`强化样本: loaded ${sd.loaded}`
    + ` 条目 ${sd.entryCount} 选中 pos${sd.selectPos}`
    + ` lv${sd.selectPosLv} 当前行 pos${sd.curEntryPos}`
    + ` lv${sd.curEntryLv} 在${sd.curRowExists}`
    + ` 下一级在${sd.nextRowExists}`
    + ` 描述「${sd.descText}」->「${sd.desc2Text}」`
    + ` 属性行 ${sd.attrRows.length}`
    + ` [${sd.attrRows.map((r) =>
      `${r.desc1}->${r.desc2}`).join(" ")}]`
    + ` 消耗 ${sd.costs.length}`
    + ` [${sd.costs.map((c) =>
      `${c.type}/${c.id}:${c.text}`).join(" ")}]`
    + ` consume2 ${sd.consume2?.text}`
    + ` 样本lv ${sd.sampleConf
      ? JSON.stringify(sd.sampleConf) : "空"}`
    + ` (等级/余额合成, EquipStrengthen/`
    + `AttrLookup/StdItems/NumericalIcon 为真实表)`);
  console.log(`强化赋值: 槽 ${strengthenStats.slotItems}`
    + ` 移槽 ${strengthenStats.slotsMoved}`
    + ` 属性项 ${strengthenStats.attrItems}`
    + ` 消耗项 ${strengthenStats.costItems}`
    + ` 赋值source命中 ${strengthenStats.sourceHit}`
    + ` 未命中 ${strengthenStats.sourceMissing}`
    + ` 缺行 ${strengthenStats.missingConf}`
    + ` 截断 ${strengthenStats.truncated}`
    + ` MC瞬态 ${strengthenStats.mcPlaying}`
    + ` txt_max${strengthenStats.txtMaxVisible}`
    + ` group2${strengthenStats.group2Visible}`
    + ` 消耗陈旧 ${strengthenStats.consumeStale}`
    + ` 余额未知 ${strengthenStats.balanceUnknown}`
    + ` 红点未赋值 ${strengthenStats.redDotUnassigned}`
    + ` 宿主缺失 ${strengthenStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (fashionStats) {
  const fd = fashionData;
  console.log(`时装样本: 页签 ${fd.tabIndex}`
    + ` type ${fd.curType} 页签图`
    + ` [${fd.tabs.map((t) =>
      `${t.tabImg}${t.redVisible ? "*" : ""}`).join("/")}]`
    + ` 列表 ${fd.items.length} 项`
    + ` 选中 id${fd.selectedId}`
    + ` 已拥有 ${fd.ownedCount}`
    + ` 消耗 ${fd.costs.length}`
    + ` [${fd.costs.map((c) =>
      `${c.type}/${c.id}:${c.text}`).join(" ")}]`
    + ` 属性当前 ${fd.attr.curLines.length} 行`
    + ` 下一级 ${fd.attr.nextLines.length} 行`
    + ` 标题「${fd.attr.curDescText}」`
    + `->「${fd.attr.nextDescText}」`
    + ` 说明${fd.attr.descVisible ? "显" : "隐"}`
    + ` 样本行 ${fd.sampleConf
      ? JSON.stringify(fd.sampleConf) : "空"}`
    + ` (条目/余额合成, Fashionattribute/`
    + `Fashionupgrade/StdItems 为真实表)`);
  console.log(`时装赋值: 页签项 ${fashionStats.tabItems}`
    + ` 时装项 ${fashionStats.fashionItems}`
    + ` 消耗项 ${fashionStats.costItems}`
    + ` 属性项 ${fashionStats.attrItems}`
    + ` 合成图 ${fashionStats.synthImages}`
    + ` 合成标签 ${fashionStats.synthLabels}`
    + ` 合成组 ${fashionStats.synthGroups}`
    + ` 赋值source命中 ${fashionStats.sourceHit}`
    + ` 未命中 ${fashionStats.sourceMissing}`
    + ` 缺行 ${fashionStats.missingConf}`
    + ` 红点未知 ${fashionStats.redUnknown}`
    + ` 余额未知 ${fashionStats.balanceUnknown}`
    + ` 激活钮${fashionStats.btnActivatVisible}`
    + ` 展示钮${fashionStats.btnWearVisible}`
    + ` 升级组${fashionStats.lvGrpVisible}`
    + ` 消耗列表${fashionStats.listCostVisible}`
    + ` 未赋值 ${fashionStats.unassigned}`
    + ` 模型未赋值 ${fashionStats.modelUnassigned}`
    + ` 宿主缺失 ${fashionStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (blessStats) {
  const bd = blessData;
  console.log(`祝福样本: case ${blessCase}`
    + ` ${JSON.stringify(bd.sampleConf)}`
    + ` level ${bd.level} progress ${bd.progressPct}`
    + ` items ${bd.items.length}`);
  console.log(`祝福赋值: 属性项 ${blessStats.attrItems}`
    + ` 星图 ${blessStats.starItems}`
    + ` 合成图 ${blessStats.synthImages}`
    + ` 合成组 ${blessStats.synthGroups}`
    + ` 赋值source命中 ${blessStats.sourceHit}`
    + ` 未命中 ${blessStats.sourceMissing}`
    + ` 缺行 ${blessStats.missingConf}`
    + ` 红点未知 ${blessStats.redUnknown}`
    + ` 未赋值 ${blessStats.unassigned}`
    + ` 宿主缺失 ${blessStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (circleStats) {
  const cd = circleData;
  console.log(`转生样本: case ${circleCase}`
    + ` ${JSON.stringify(cd.sampleConf)}`
    + ` circle ${cd.circle} isMax ${cd.isMax}`
    + ` items ${cd.items.length}`
    + ` red ${cd.redVisible}`);
  console.log(`转生赋值: 属性项 ${circleStats.attrItems}`
    + ` 消耗项 ${circleStats.materItems}`
    + ` 赋值source命中 ${circleStats.sourceHit}`
    + ` 未命中 ${circleStats.sourceMissing}`
    + ` 缺行 ${circleStats.missingConf}`
    + ` 红点未知 ${circleStats.redUnknown}`
    + ` 余额未知 ${circleStats.balanceUnknown}`
    + ` 未赋值 ${circleStats.unassigned}`
    + ` 宿主缺失 ${circleStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (meridianStats) {
  const md = meridianData;
  console.log(`经脉样本: case ${meridianCase}`
    + ` ${JSON.stringify(md.sampleConf)}`
    + ` level ${md.level} isMax ${md.isMax}`
    + ` cur ${md.curItems.length}`
    + ` next ${md.nextItems.length}`
    + ` red ${md.redVisible}`);
  console.log(`经脉赋值: 当前属性项 ${meridianStats.attrCurItems}`
    + ` 下一属性项 ${meridianStats.attrNextItems}`
    + ` 数字项 ${meridianStats.digitItems}`
    + ` 穴位 ${meridianStats.pointItems}`
    + ` 连线 ${meridianStats.lineItems}`
    + ` 页签 ${meridianStats.tabItems}`
    + ` 赋值source命中 ${meridianStats.sourceHit}`
    + ` 未命中 ${meridianStats.sourceMissing}`
    + ` 缺行 ${meridianStats.missingConf}`
    + ` 红点未知 ${meridianStats.redUnknown}`
    + ` 余额未知 ${meridianStats.balanceUnknown}`
    + ` 内功未知 ${meridianStats.ngUnknown}`
    + ` 未赋值 ${meridianStats.unassigned}`
    + ` 宿主缺失 ${meridianStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (skillStats) {
  const sd = skillData;
  console.log(`技能样本: case ${skillCase}`
    + ` type ${sd.type} job ${sd.job}`
    + ` items ${sd.items.length}`
    + ` ids ${sd.items.map((i) => i.skillId).join(",")}`
    + ` red ${sd.redCount}`);
  console.log(`技能赋值: 技能项 ${skillStats.skillItems}`
    + ` 红点 ${skillStats.redDots}`
    + ` 赋值source命中 ${skillStats.sourceHit}`
    + ` 未命中 ${skillStats.sourceMissing}`
    + ` 缺行 ${skillStats.missingConf}`
    + ` 开放未知 ${skillStats.openUnknown}`
    + ` 条件未知 ${skillStats.condUnknown}`
    + ` 未赋值 ${skillStats.unassigned}`
    + ` 宿主缺失 ${skillStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (ghostStats) {
  const gd = ghostData;
  console.log(`神魔样本: case ${ghostCase}`
    + ` tab ${gd.tabIndex} loaded ${gd.loaded}`
    + ` rows ${gd.rows.length}`
    + ` resonance ${gd.resonance
      ? `${gd.resonance.minLv}/`
        + `${gd.resonance.maxLv}`
        + `+${gd.resonance.bonus}` : "无"}`
    + ` dot ${gd.dotVisible}`);
  console.log(`神魔赋值: 页签 ${ghostStats.tabItems}`
    + ` 神魔项 ${ghostStats.ghostItems}`
    + ` 消耗项 ${ghostStats.costItems}`
    + ` 共鸣项 ${ghostStats.resonateItems}`
    + ` 称号属性项 ${ghostStats.titleAttrItems}`
    + ` 红点 ${ghostStats.redDots}`
    + ` 保险条 ${ghostStats.barItems}`
    + ` 赋值source命中 ${ghostStats.sourceHit}`
    + ` 未命中 ${ghostStats.sourceMissing}`
    + ` 缺行 ${ghostStats.missingConf}`
    + ` 红点未知 ${ghostStats.redUnknown}`
    + ` 余额未知 ${ghostStats.balanceUnknown}`
    + ` 未赋值 ${ghostStats.unassigned}`
    + ` 宿主缺失 ${ghostStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (soulStats) {
  const sd = soulData;
  console.log(`兵魂样本: case ${soulCase}`
    + ` tab ${sd.tabIndex} kind ${sd.viewKind}`
    + ` weapon ${sd.weaponId}`
    + ` loaded ${sd.loaded}`
    + ` redPts ${sd.redPoint1}/${sd.redPoint2}`);
  console.log(`兵魂赋值: 武器页签 ${soulStats.weaponTabs}`
    + ` 视图页签 ${soulStats.viewTabs}`
    + ` 属性项 ${soulStats.attrItems}`
    + ` buff项 ${soulStats.buffItems}`
    + ` 消耗项 ${soulStats.costItems}`
    + ` 物品项 ${soulStats.goodsItems}`
    + ` 替代项 ${soulStats.moneyItems}`
    + ` 红点 ${soulStats.redDots}`
    + ` 星图 ${soulStats.starImages}`
    + ` 子节点 ${soulStats.subNodes}`
    + ` 赋值source命中 ${soulStats.sourceHit}`
    + ` 未命中 ${soulStats.sourceMissing}`
    + ` 缺行 ${soulStats.missingConf}`
    + ` 红点未知 ${soulStats.redUnknown}`
    + ` 余额未知 ${soulStats.balanceUnknown}`
    + ` 开放未知 ${soulStats.openUnknown}`
    + ` 未赋值 ${soulStats.unassigned}`
    + ` 宿主缺失 ${soulStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (taskStats) {
  const td = taskData;
  console.log(`任务样本: case ${taskCase}`
    + ` tab ${td.tabIndex} loaded ${td.loaded}`
    + ` rows ${td.rows.length}`
    + ` team ${td.team.count}`
    + ` info ${td.info
      ? `${td.info.taskID}/${td.info.taskState}` : "无"}`);
  console.log(`任务赋值: 任务项 ${taskStats.taskItems}`
    + ` 活动项 ${taskStats.actItems}`
    + ` 队伍项 ${taskStats.teamItems}`
    + ` 奖励项 ${taskStats.rewardItems}`
    + ` needitems标签 ${taskStats.needItemLabels}`
    + ` 传送标签 ${taskStats.sendLabels}`
    + ` 完成图 ${taskStats.completeImgs}`
    + ` 飞鞋组 ${taskStats.flyGrps}`
    + ` 赋值source命中 ${taskStats.sourceHit}`
    + ` 未命中 ${taskStats.sourceMissing}`
    + ` 缺行 ${taskStats.missingConf}`
    + ` 活动未知 ${taskStats.actUnknown}`
    + ` 持有未知 ${taskStats.balanceUnknown}`
    + ` 经验未知 ${taskStats.expUnknown}`
    + ` 未赋值 ${taskStats.unassigned}`
    + ` 宿主缺失 ${taskStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (settingStats) {
  const sd = settingData;
  console.log(`设置样本: case ${settingCase}`
    + ` tab ${sd.tabIndex} loaded ${sd.loaded}`
    + ` view ${sd.viewSkinClass}`
    + ` checks ${Object.keys(sd.checks).length}`
    + ` items ${sd.itemRows.length}`
    + ` groups ${sd.recycleGroups.length}`
    + ` autoFix ${sd.autoFix.length}`);
  console.log(`设置赋值: 页签 ${settingStats.tabItems}`
    + ` 勾选 ${settingStats.checkItems}`
    + ` 快速标签 ${settingStats.quickLabels}`
    + ` 技能勾选 ${settingStats.skillChecks}`
    + ` 物品项 ${settingStats.itemItems}`
    + ` 下拉项 ${settingStats.dropItems}`
    + ` 回收组 ${settingStats.recycleGroups}`
    + ` 回收勾选 ${settingStats.recycleChecks}`
    + ` 滑杆 ${settingStats.sliders}`
    + ` 输入 ${settingStats.inputs}`
    + ` 子节点 ${settingStats.subNodes}`
    + ` 赋值source命中 ${settingStats.sourceHit}`
    + ` 未命中 ${settingStats.sourceMissing}`
    + ` 缺行 ${settingStats.missingConf}`
    + ` 职业未知 ${settingStats.jobUnknown}`
    + ` 技能未知 ${settingStats.skillUnknown}`
    + ` 开放未知 ${settingStats.openUnknown}`
    + ` vip未知 ${settingStats.vipUnknown}`
    + ` 特权未知 ${settingStats.recoverUnknown}`
    + ` 未赋值 ${settingStats.unassigned}`
    + ` 宿主缺失 ${settingStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (chatStats) {
  const cd = chatData;
  console.log(`聊天样本: case ${chatCase}`
    + ` view ${cd.view} tab ${cd.tabIndex}`
    + ` loaded ${cd.loaded}`
    + ` rows ${cd.rows.length}`
    + ` channel ${cd.channelLabel}`);
  console.log(`聊天赋值: 消息项 ${chatStats.chatItems}`
    + ` 页签 ${chatStats.tabItems}`
    + ` 菜单项 ${chatStats.menuItems}`
    + ` 下拉项 ${chatStats.chanItems}`
    + ` 表情图 ${chatStats.faceItems}`
    + ` 系统行 ${chatStats.systemRows}`
    + ` 表情行 ${chatStats.faceRows}`
    + ` logo行 ${chatStats.logoRows}`
    + ` 赋值source命中 ${chatStats.sourceHit}`
    + ` 未命中 ${chatStats.sourceMissing}`
    + ` 未知频道 ${chatStats.unknownChannel}`
    + ` 关闭过滤未知 ${chatStats.closeFilterUnknown}`
    + ` 未赋值 ${chatStats.unassigned}`
    + ` 宿主缺失 ${chatStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (bossStats) {
  const bd = bossData;
  console.log(`Boss样本: case ${bossCase}`
    + ` tab ${bd.tabIndex} mold ${bd.curMold}`
    + ` group ${bd.group} loaded ${bd.loaded}`
    + ` tabs ${bd.tabs.length}`
    + ` rows ${bd.rows.length}`
    + ` drops ${bd.drops.length}`
    + ` detail ${bd.detailSerial}`
    + (bd.magic
      ? ` magicRows ${bd.magic.rows.length}`
        + ` magicSel ${bd.magic.selectedSerial}`
        + ` show ${bd.magic.ascription.length}/`
        + `${bd.magic.brave.length}/`
        + `${bd.magic.partake.length}` : "")
    + (bd.personal
      ? ` personalRows ${bd.personal.rows.length}`
        + ` award ${bd.personal.awardDrops.length}`
        + ` slider ${bd.personal.sliderValue}`
        + ` next ${bd.personal.nextSerial}` : ""));
  console.log(`Boss赋值: 页签 ${bossStats.tabItems}`
    + ` 行 ${bossStats.bossItems}`
    + ` magic行 ${bossStats.magicItems}`
    + ` magic格 ${bossStats.magicDropItems}`
    + ` personal行 ${bossStats.personalItems}`
    + ` 首奖格 ${bossStats.awardItems}`
    + ` 掉落格 ${bossStats.dropItems}`
    + ` 赋值source命中 ${bossStats.sourceHit}`
    + ` 未命中 ${bossStats.sourceMissing}`
    + ` 缺行 ${bossStats.missingConf}`
    + ` 掉落缺行 ${bossStats.dropMissingConf}`
    + ` vip名缺 ${bossStats.vipNameMissing}`
    + ` 详情条目缺 ${bossStats.detailEntryMissing}`
    + ` 开服未知 ${bossStats.openDayUnknown}`
    + ` magic缺行 ${bossStats.magicMissingConf}`
    + ` show缺 ${bossStats.magicShowMissing}`
    + ` taget未知 ${bossStats.magicTagetUnknown}`
    + ` sort未知 ${bossStats.magicSortUnknown}`
    + ` 技能文案缺 ${bossStats.skillDescMissing}`
    + ` slider未知 ${bossStats.sliderUnknown}`
    + ` 未赋值 ${bossStats.unassigned}`
    + ` 宿主缺失 ${bossStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (dealsStats) {
  const dd = dealsData;
  console.log(`交易样本: case ${dealsCase}`
    + ` view ${dd.view} loaded ${dd.loaded}`
    + ` isDeals ${dd.isDeals}`
    + ` playerName ${dd.playerNameText}`
    + ` myName ${dd.myNameText}`
    + ` invites ${dd.inviteCount}`
    + ` conf ${JSON.stringify(dd.sampleConf)}`);
  console.log(`交易赋值: 我格 ${dealsStats.myItems}`
    + ` 对方格 ${dealsStats.otherItems}`
    + ` 货币面板 ${dealsStats.moneyPanels}`
    + ` 赋值source命中 ${dealsStats.sourceHit}`
    + ` 未命中 ${dealsStats.sourceMissing}`
    + ` 缺行 ${dealsStats.missingConf}`
    + ` 残留格 ${dealsStats.staleSlots}`
    + ` 未赋值 ${dealsStats.unassigned}`
    + ` 宿主缺失 ${dealsStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rolePetStats) {
  const rd = rolePetData;
  console.log(`圣宠样本: case ${rolePetCase}`
    + ` view ${rd.view} loaded ${rd.loaded}`
    + ` 选中 ${rd.selectedIndex}`
    + ` type${rd.selected?.type ?? "无"}`
    + `/id${rd.selected?.id ?? "无"}`
    + ` active ${rd.active} shown ${rd.shown}`
    + ` remain ${rd.remainText ?? "无"}`
    + ` btn ${rd.btnVisible == null ? "不动"
      : rd.btnVisible ? "显" : "隐"}`
    + ` label ${rd.btnLabel ?? "(不动)"}`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`圣宠赋值: 宠物项 ${rolePetStats.petItems}`
    + ` 赋值source命中 ${rolePetStats.sourceHit}`
    + ` 未命中 ${rolePetStats.sourceMissing}`
    + ` 缺行 ${rolePetStats.missingConf}`
    + ` 空配置 ${rolePetStats.emptyConfig}`
    + ` 越界 ${rolePetStats.outOfRange}`
    + ` 未赋值 ${rolePetStats.unassigned}`
    + ` 宿主缺失 ${rolePetStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (ruleStats) {
  const rd = ruleData;
  console.log(`规则样本: case ${ruleCase}`
    + ` source ${rd.source}`
    + ` id ${rd.ruleId ?? "无"}`
    + ` assigned ${rd.assigned}`
    + ` 段 ${rd.contentSegments.length}`
    + ` 文长 ${rd.contentText?.length ?? 0}`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`规则赋值: 赋值source命中 ${ruleStats.sourceHit}`
    + ` 未命中 ${ruleStats.sourceMissing}`
    + ` 缺表 ${ruleStats.missingConf}`
    + ` 缺行 ${ruleStats.missingRow}`
    + ` 未赋值 ${ruleStats.unassigned}`
    + ` 宿主缺失 ${ruleStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    const shown = { ...i.runtimeData,
      text: i.runtimeData.text?.slice(0, 60),
      richText: i.runtimeData.richText?.slice(0, 60) };
    console.log(`  DATA ${i.path} ${JSON.stringify(shown)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (fuliStats) {
  const rd = fuliData;
  console.log(`4366样本: case ${fuliCase}`
    + ` loaded ${rd.loaded}`
    + ` 页签 ${rd.tabs.map((t) => t.index).join("/") || "无"}`
    + ` 选中 ${rd.selectedIndex}`
    + `/组${rd.selectedTabIndex ?? "无"}`
    + ` 红点 ${rd.redPoint1Visible ? 1 : 0}`
    + `/${rd.redPoint2Visible ? 1 : 0}`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`4366赋值: 页签项 ${fuliStats.tabItems}`
    + ` 手机项 ${fuliStats.phoneItems}`
    + ` 认证项 ${fuliStats.cardItems}`
    + ` 登录项 ${fuliStats.loginItems}`
    + ` 奖励项 ${fuliStats.rewardItems}`
    + ` 赋值source命中 ${fuliStats.sourceHit}`
    + ` 未命中 ${fuliStats.sourceMissing}`
    + ` 缺行 ${fuliStats.itemMissing}`
    + ` red2Stale ${fuliStats.red2Stale}`
    + ` 未赋值 ${fuliStats.unassigned}`
    + ` 宿主缺失 ${fuliStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tradeStats) {
  const rd = tradeData;
  console.log(`交易行样本: case ${tradeCase}`
    + ` loaded ${rd.loaded}`
    + ` 页签 ${rd.tabIndex}/${rd.title}`
    + ` 子视图 ${rd.viewSkinClass}`
    + ` 红点 ${rd.receiveRed}`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`交易行赋值: 页签项 ${tradeStats.tabItems}`
    + ` 分类项 ${tradeStats.buyTabItems}`
    + ` 购买项 ${tradeStats.buyItems}`
    + ` 在售项 ${tradeStats.sellingItems}`
    + ` 领取项 ${tradeStats.receiveItems}`
    + ` 子节点 ${tradeStats.subNodes}`
    + ` 赋值source命中 ${tradeStats.sourceHit}`
    + ` 未命中 ${tradeStats.sourceMissing}`
    + ` 缺行 ${tradeStats.itemMissing}`
    + ` 对比未知 ${tradeStats.compareUnknown}`
    + ` 未赋值 ${tradeStats.unassigned}`
    + ` 宿主缺失 ${tradeStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (fubenStats) {
  const rd = fubenData;
  console.log(`副本样本: case ${fubenCase}`
    + ` branch ${rd.branch}`
    + ` act ${rd.currentActId}/type${rd.activityType}`
    + ` 标签 ${rd.labels.fbLabel1 ?? "无"}`
    + `/${rd.labels.fbLabel3 ?? "无"}`
    + ` actTime ${rd.actTimeText ?? "无"}`
    + ` campTime ${rd.campTimeText ?? "无"}`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`副本赋值: 排行项 ${fubenStats.rankItems}`
    + ` rankGroup${rd.rankGroupVisible ? "显" : "隐"}`
    + ` timeGrp${rd.timeGrpVisible ? "显" : "隐"}`
    + ` 宝箱${rd.box.visible ? "显" : "隐"}`
    + `${rd.box.scoreText ?? ""}`
    + ` 红点${rd.box.redVisible ? 1 : 0}`
    + ` 逃脱${rd.escape.canEscape ? "可" : "否"}`
    + ` 赋值source命中 ${fubenStats.sourceHit}`
    + ` 未命中 ${fubenStats.sourceMissing}`
    + ` 未赋值 ${fubenStats.unassigned}`
    + ` 宿主缺失 ${fubenStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter((x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (copiesStats) {
  const rd = copiesData;
  console.log(`活动入口样本: case ${copiesCase}`
    + ` 页签 ${rd.tabCount}`
    + ` 选中 ${rd.curIndex}`
    + `/act${rd.selectedActivityId ?? "无"}`
    + ` 状态[${rd.tabs.map(
        (t) => t.stateKind).join("/")}]`
    + ` 文案[${rd.tabs.map(
        (t) => t.stateText ?? "未赋值")
        .join("/")}]`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`活动入口赋值: 页签项`
    + ` ${copiesStats.tabItems}`
    + ` 奖励项 ${copiesStats.rewardItems}`
    + ` 红点页签 ${copiesStats.redTabs}`
    + ` 详情${rd.detail
        ? `按钮${rd.detail.enterVisible
            ? rd.detail.enterLabel : "隐"}`
          + `/规则${rd.detail.ruleId ?? "无"}`
        : "无"}`
    + ` 赋值source命中 ${copiesStats.sourceHit}`
    + ` 未命中 ${copiesStats.sourceMissing}`
    + ` 未赋值 ${copiesStats.unassigned}`
    + ` 宿主缺失 ${copiesStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (worshipStats) {
  const rd = worshipData;
  console.log(`膜拜样本: case ${worshipCase}`
    + ` act${rd.actID} 单职业${rd.singleJob}`
    + ` 可见${worshipStats.visibleItems}`
    + ` 榜赋值${rd.rankAssigned}`
    + ` 次数赋值${rd.countAssigned}`
    + ` 名字[${rd.items.map(
        (i) => i.playName ?? "未赋值")
        .join("/")}]`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`膜拜赋值: 赋值source命中`
    + ` ${worshipStats.sourceHit}`
    + ` 未命中 ${worshipStats.sourceMissing}`
    + ` 未赋值 ${worshipStats.unassigned}`
    + ` (特效${rd.effectUnassigned}`
    + `/模型${rd.modelUnassigned}`
    + `/次数${rd.countUnassigned}`
    + `/名字${rd.nameUnassigned})`
    + ` 宿主缺失 ${worshipStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rankStats) {
  const rd = rankData;
  console.log(`排行榜样本: case ${rankCase}`
    + ` type${rd.type} 按钮${rd.btns.length}`
    + ` 选中btn${rd.selectedBtn}`
    + ` 行${rankStats.rowItems}/${rd.total}`
    + ` 页${rd.pageText}`
    + ` desc「${rd.descText ?? "未赋值"}」`
    + ` guild「${rd.guildText ?? "未赋值"}」`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`排行榜赋值: 赋值source命中`
    + ` ${rankStats.sourceHit}`
    + ` 未命中 ${rankStats.sourceMissing}`
    + ` 未赋值 ${rankStats.unassigned}`
    + ` (模型${rd.modelUnassigned}`
    + `/菜单${rd.menuUnassigned}`
    + `/Tips视图${rd.tipsViewUnassigned}`
    + `/Tips缺行${rd.titleTipMissing})`
    + ` 宿主缺失 ${rankStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (flyStats) {
  const fd = flyData;
  console.log(`飞鞋样本: case ${flyCase}`
    + ` 页签${flyStats.tabItems}`
    + `/${fd.tabs.length}`
    + ` 选中id${fd.selectedId}`
    + ` 下标${fd.selectedTabIndex}`
    + `/旧${fd.oldSelectedIndex}`
    + ` 目的地${flyStats.destItems}`
    + ` 过滤${fd.filteredOut}`
    + ` count「${fd.countText ?? "未赋值"}」`
    + ` consume「${fd.consumeText ?? "未赋值"}」`
    + ` conf ${JSON.stringify(fd.sampleConf)}`);
  console.log(`飞鞋赋值: 赋值source命中`
    + ` ${flyStats.sourceHit}`
    + ` 未命中 ${flyStats.sourceMissing}`
    + ` 未赋值 ${flyStats.unassigned}`
    + ` (门槛未知${fd.gateUnknown}`
    + `/缺行${fd.missingLevel}`
    + `/规则${fd.ruleUnassigned}`
    + `/cost不一致${fd.costMismatch})`
    + ` 宿主缺失 ${flyStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (cumulStats) {
  const cd = cumulData;
  console.log(`累计在线样本: case ${cumulCase}`
    + ` 累计${cd.cumulTime ?? "未知"}秒`
    + ` day${cd.day ?? "未知"}`
    + ` 档${cumulStats.item1Items}`
    + `+${cumulStats.item2Items}`
    + ` 状态${[...cd.items1, ...cd.items2]
        .map((i) => i.state).join("/")}`
    + ` 红点${cd.redTotal ?? "未知"}`
    + ` curr${cd.curr?.id ?? "未知"}`
    + ` mask${cd.curr?.barMaskWidth
        ?? "未知"}`
    + ` scroll${cd.scrollTarget ?? "无"}`
    + ` conf ${JSON.stringify(cd.sampleConf)}`);
  console.log(`累计在线赋值: 赋值source命中`
    + ` ${cumulStats.sourceHit}`
    + ` 未命中 ${cumulStats.sourceMissing}`
    + ` 未赋值 ${cumulStats.unassigned}`
    + ` (特效${cd.effUnassigned}`
    + `/奖励缺行${cd.rewardMissing}`
    + `/状态缺失${cd.stateMissing})`
    + ` 宿主缺失 ${cumulStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (donationStats) {
  const dd = donationData;
  console.log(`捐献榜样本: case ${donationCase}`
    + ` 页签${dd.tabIndex}`
    + ` 行${donationStats.itemItems}`
    + ` 分支${dd.items
        .map((i) => i.branch).join("/")}`
    + ` rankImg${dd.items
        .map((i) => i.rankImgSource).join("/")}`
    + ` 占位${dd.placeholderCount}`
    + ` 我捐${dd.myDonaTion ?? "未知"}`
    + `/名次${dd.myRanking ?? "未知"}`
    + ` min${dd.minNum ?? "未知"}`
    + ` 捐献窗${dd.donateOpen}`
    + `/输入${dd.curInputNum}`
    + `/可捐${dd.canDonate}`
    + ` conf ${JSON.stringify(dd.sampleConf)}`);
  console.log(`捐献榜赋值: 赋值source命中`
    + ` ${donationStats.sourceHit}`
    + ` 未命中 ${donationStats.sourceMissing}`
    + ` 未赋值 ${donationStats.unassigned}`
    + ` (状态缺失${dd.stateMissing}`
    + `/info缺失${dd.infoMissing}`
    + `/配置缺失${dd.confMissing}`
    + `/残留行${dd.staleItems})`
    + ` 宿主缺失 ${donationStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (firstChargeStats) {
  const fd = firstChargeData;
  console.log(`首充样本: case ${firstChargeCase}`
    + ` 第${fd.day}天`
    + ` 礼包${firstChargeStats.itemItems}项`
    + ` sum${fd.sum ?? "未知"}`
    + `/${fd.chargeCount ?? "未知"}`
    + ` 已领${fd.claimed}`
    + ` 可领钮${fd.btnGetVisible}`
    + ` 充值钮${fd.btnChargeVisible}`
    + ` 红点${fd.redPoints.join("/")}`
    + ` desc${fd.descSource}`
    + ` eff${fd.weaponEff}`
    + ` conf ${JSON.stringify(fd.sampleConf)}`);
  console.log(`首充赋值: 赋值source命中`
    + ` ${firstChargeStats.sourceHit}`
    + ` 未命中 ${firstChargeStats.sourceMissing}`
    + ` 未赋值 ${firstChargeStats.unassigned}`
    + ` (状态缺失${fd.stateMissing}`
    + `/配置缺失${fd.confMissing}`
    + `/行缺失${fd.rowMissing}`
    + `/礼包缺行${fd.missingGiftConf})`
    + ` 宿主缺失 ${firstChargeStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (secondChargeStats) {
  const sd = secondChargeData;
  console.log(`再充样本: case ${secondChargeCase}`
    + ` 礼包${secondChargeStats.itemItems}项`
    + ` sum${sd.sum ?? "未知"}`
    + `/${sd.threshold}`
    + ` (Count${sd.chargeCount ?? "未知"})`
    + ` 已领${sd.claimed}`
    + ` 可领钮${sd.btnGetVisible}`
    + ` 充值钮${sd.btnChargeVisible}`
    + ` desc${sd.descSource}`
    + ` eff${sd.weaponEff}`
    + ` conf ${JSON.stringify(sd.sampleConf)}`);
  console.log(`再充赋值: 赋值source命中`
    + ` ${secondChargeStats.sourceHit}`
    + ` 未命中 ${secondChargeStats.sourceMissing}`
    + ` 未赋值 ${secondChargeStats.unassigned}`
    + ` (状态缺失${sd.stateMissing}`
    + `/配置缺失${sd.confMissing}`
    + `/行缺失${sd.rowMissing}`
    + `/礼包缺行${sd.missingGiftConf})`
    + ` 宿主缺失 ${secondChargeStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (onlineRewardsStats) {
  const od = onlineRewardsData;
  console.log(`在线奖励样本: case ${onlineRewardsCase}`
    + ` 阶段${od.phase}`
    + ` 档${od.index ?? "未知"}`
    + `/${od.rewardNumMax}`
    + ` 在线${od.onlineSec ?? "未知"}秒`
    + ` getTime${od.getTime}`
    + ` actTime=${od.actTimeText}`
    + ` actTime2=${od.actTime2Text}`
    + ` 奖励${od.award?.id ?? "无"}`
    + ` conf ${JSON.stringify(od.sampleConf)}`);
  console.log(`在线奖励赋值: 赋值source命中`
    + ` ${onlineRewardsStats.sourceHit}`
    + ` 未命中 ${onlineRewardsStats.sourceMissing}`
    + ` 未赋值 ${onlineRewardsStats.unassigned}`
    + ` (状态缺失${od.stateMissing}`
    + `/配置缺失${od.confMissing}`
    + `/行缺失${od.rewardRowMissing}`
    + `/奖励缺行${od.missingAwardConf})`
    + ` 宿主缺失 ${onlineRewardsStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (secretLandStats) {
  const sd = secretLandData;
  console.log(`秘境打宝样本: case ${secretLandCase}`
    + ` 阶段${sd.phase}`
    + ` 分数${sd.scores.secretBoxScore}`
    + `/${sd.scores.wordsBoxScore}`
    + `/${sd.scores.materialsBoxScore}`
    + ` fuben${sd.fubenID ?? "未知"}`
    + ` 剩余${sd.remainingMs ?? "未知"}ms`
    + ` actTime=${sd.actTimeText}`
    + ` 宝箱${sd.items.map(
        (i) => i?.id ?? "无").join("/")}`
    + ` conf ${JSON.stringify(sd.sampleConf)}`);
  console.log(`秘境打宝赋值: 赋值source命中`
    + ` ${secretLandStats.sourceHit}`
    + ` 未命中 ${secretLandStats.sourceMissing}`
    + ` 未赋值 ${secretLandStats.unassigned}`
    + ` (配置缺失${sd.confMissing}`
    + `/档缺失${sd.awardMissing}`
    + `/名缺失${sd.nameMissing}`
    + `/奖励缺行${sd.missingAwardConf}`
    + `/倒计时未赋值${sd.timeUnassigned}`
    + `/特效${sd.itemEffCount})`
    + ` 宿主缺失 ${secretLandStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (autoReviveStats) {
  const ad = autoReviveData;
  console.log(`自动复活样本: case ${autoReviveCase}`
    + ` id${ad.reviveID}`
    + ` cd=${ad.cdTimeText}`
    + ` 特权加速${ad.vipAccelerated}`
    + ` 按钮${ad.buttons.map(
        (b) => b.label).join("/") || "无"}`
    + ` money=${ad.moneyImgSource}`
    + `/${ad.moneyNumText}`
    + ` conf ${JSON.stringify(ad.sampleConf)}`);
  console.log(`自动复活赋值: 赋值source命中`
    + ` ${autoReviveStats.sourceHit}`
    + ` 未命中 ${autoReviveStats.sourceMissing}`
    + ` 未赋值 ${autoReviveStats.unassigned}`
    + ` (配置缺失${ad.confMissing}`
    + `/图标缺失${ad.moneyIconMissing}`
    + `/截断${ad.selectTruncated})`
    + ` 按钮${autoReviveStats.buttons}`
    + ` 宿主缺失 ${autoReviveStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (mapMaxStats) {
  const md = mapMaxData;
  console.log(`大地图样本: case ${mapMaxCase}`
    + ` loaded${md.loaded}`
    + ` nScale${md.nScale}`
    + ` 窗${md.windowWidth}x${md.windowHeight}`
    + ` 点${md.dots.length}`
    + ` 传送${md.teleports.length}`
    + ` 路线${md.route.length}`
    + ` 技能${md.skills.map(
        (x) => x.icon).join("/")}`
    + ` conf ${JSON.stringify(md.sampleConf)}`);
  console.log(`大地图赋值: 赋值source命中`
    + ` ${mapMaxStats.sourceHit}`
    + ` 未命中 ${mapMaxStats.sourceMissing}`
    + ` 未赋值 ${mapMaxStats.unassigned}`
    + ` 合成图${mapMaxStats.synthImages}`
    + `/标签${mapMaxStats.synthLabels}`
    + ` 宿主缺失 ${mapMaxStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (mapMiniStats) {
  const md = mapMiniData;
  console.log(`小地图样本: case ${mapMiniCase}`
    + ` phase${md.phase}`
    + ` nScale${md.nScale}`
    + ` 图${md.imageWidth}x${md.imageHeight}`
    + ` 点${md.dots.length}`
    + ` 传送${md.teleports.length}`
    + ` conf ${JSON.stringify(md.sampleConf)}`);
  console.log(`小地图赋值: 赋值source命中`
    + ` ${mapMiniStats.sourceHit}`
    + ` 未命中 ${mapMiniStats.sourceMissing}`
    + ` 未赋值 ${mapMiniStats.unassigned}`
    + ` 合成图${mapMiniStats.synthImages}`
    + `/标签${mapMiniStats.synthLabels}`
    + ` 宿主缺失 ${mapMiniStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (callStats) {
  const cd = callData;
  console.log(`召集样本: case ${callCase}`
    + ` 标题${cd.title}`
    + ` 队伍${cd.isTeam}`
    + ` 关窗${cd.closedImmediately}`
    + ` 抛错${cd.openThrew}`
    + ` conf ${JSON.stringify(cd.sampleConf)}`);
  console.log(`召集赋值: 赋值source命中`
    + ` ${callStats.sourceHit}`
    + ` 未命中 ${callStats.sourceMissing}`
    + ` 未赋值 ${callStats.unassigned}`
    + ` 标题赋值 ${callStats.titleAssigned}`
    + ` 宿主缺失 ${callStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (violentStats) {
  const vd2 = violentData;
  console.log(`狂暴样本: case ${violentCase}`
    + ` 页签${vd2.tab} 行${vd2.rows.length}`
    + ` 状态${vd2.curstate}`
    + ` 消耗${vd2.costMoney}/${vd2.curMoney}`
    + ` vipLv${vd2.vipLv}`
    + ` 动作${vd2.openAction}`
    + ` conf ${JSON.stringify(vd2.sampleConf)}`);
  console.log(`狂暴赋值: 页签项`
    + ` ${violentStats.tabItems}`
    + ` 行项 ${violentStats.rowItems}`
    + ` 赋值source命中`
    + ` ${violentStats.sourceHit}`
    + ` 未命中 ${violentStats.sourceMissing}`
    + ` 未赋值 ${violentStats.unassigned}`
    + ` 标题赋值 ${violentStats.titleAssigned}`
    + ` 宿主缺失 ${violentStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (bossBoxStats) {
  const bd = bossBoxData;
  console.log(`宝箱样本: case ${bossBoxCase}`
    + ` 钥匙${bd.keyNum}`
    + ` 选中${bd.selectIndex}`
    + ` 自动选${bd.autoSelected}`
    + ` 按钮${bd.btnText ?? "默认"}`
    + ` 动作${bd.click.action}`
    + ` conf ${JSON.stringify(bd.sampleConf)}`);
  console.log(`宝箱赋值: 格项`
    + ` ${bossBoxStats.boxItems}`
    + ` 赋值source命中`
    + ` ${bossBoxStats.sourceHit}`
    + ` 未命中 ${bossBoxStats.sourceMissing}`
    + ` 未赋值 ${bossBoxStats.unassigned}`
    + ` 宿主缺失 ${bossBoxStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (washRedStats) {
  const wd = washRedData;
  console.log(`洗红名样本: case ${washRedCase}`
    + ` npcId${wd.npcId}`
    + ` 今日次数${wd.washCount}`
    + ` 抛错${wd.threwStage}`
    + ` conf ${JSON.stringify(wd.sampleConf)}`);
  console.log(`洗红名赋值: 档项`
    + ` ${washRedStats.rowItems}`
    + ` 赋值source命中`
    + ` ${washRedStats.sourceHit}`
    + ` 未命中 ${washRedStats.sourceMissing}`
    + ` 未赋值 ${washRedStats.unassigned}`
    + ` 标题赋值 ${washRedStats.titleAssigned}`
    + ` 宿主缺失 ${washRedStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (shabakStats) {
  const sd = shabakData;
  console.log(`沙巴克奖励样本: case ${shabakCase}`
    + ` 城主${sd.playerName}`
    + ` 行会${sd.guildName}`
    + ` 奖励${sd.rewards.length}件`
    + ` 缺行${sd.noticeMissing}`
    + ` conf ${JSON.stringify(sd.sampleConf)}`);
  console.log(`沙巴克奖励赋值: 奖励项`
    + ` ${shabakStats.rewardItems}`
    + ` 赋值source命中`
    + ` ${shabakStats.sourceHit}`
    + ` 未命中 ${shabakStats.sourceMissing}`
    + ` 未赋值 ${shabakStats.unassigned}`
    + ` 名单赋值 ${shabakStats.namesAssigned}`
    + ` 宿主缺失 ${shabakStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (npcStats) {
  const nd = npcData;
  console.log(`NPC主窗样本: case ${npcCase}`
    + ` npc${nd.npcId}「${nd.npcName}」`
    + ` 功能${nd.items.length}项`
    + ` 传送${nd.transItems.length}项`
    + ` look${nd.lookVisible}`
    + ` conf ${JSON.stringify(nd.sampleConf)}`);
  console.log(`NPC主窗赋值: 功能项`
    + ` ${npcStats.funcItems}`
    + ` 传送项 ${npcStats.transItems}`
    + ` 赋值source命中`
    + ` ${npcStats.sourceHit}`
    + ` 未命中 ${npcStats.sourceMissing}`
    + ` 未赋值 ${npcStats.unassigned}`
    + ` 宿主缺失 ${npcStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rechargeStats) {
  const rd = rechargeData;
  console.log(`充值主窗样本: case ${rechargeCase}`
    + ` pf${rd.pfID} 行${rd.rowCount}`
    + ` 档位${rd.assignedCount}/8`
    + ` 溢出${rd.overflowCount}`
    + ` pf缺失${rd.pfMissing}`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`充值主窗赋值: 档位`
    + ` ${rechargeStats.slotsAssigned}`
    + ` 赋值source命中`
    + ` ${rechargeStats.sourceHit}`
    + ` 未命中 ${rechargeStats.sourceMissing}`
    + ` 未赋值 ${rechargeStats.unassigned}`
    + ` 宿主缺失 ${rechargeStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rechargeGameCatStats) {
  const rd = rechargeGameCatData;
  console.log(`充值GameCat样本: case`
    + ` ${rechargeGameCatCase}`
    + ` pf${rd.pfID} 行${rd.rowCount}`
    + ` 档位${rd.itemCount}`
    + ` 返利文案${rd.rebateTxtVisible}`
    + ` pf缺失${rd.pfMissing}`
    + ` conf ${JSON.stringify(rd.sampleConf)}`);
  console.log(`充值GameCat赋值: 档位`
    + ` ${rechargeGameCatStats.itemsAssigned}`
    + ` 赋值source命中`
    + ` ${rechargeGameCatStats.sourceHit}`
    + ` 未命中`
    + ` ${rechargeGameCatStats.sourceMissing}`
    + ` 未赋值 ${rechargeGameCatStats.unassigned}`
    + ` 宿主缺失 ${rechargeGameCatStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rechargeRequestStats) {
  const rd = rechargeRequestData;
  console.log(`充值Request样本: case`
    + ` ${rechargeRequestCase}`
    + ` tips「${rd.tipsText ?? "未赋值"}」`
    + ` 残留${rd.residual}`
    + ` percent${rd.percentWidth}x`
    + `${rd.percentHeight}`);
  console.log(`充值Request赋值: tips`
    + ` ${rechargeRequestStats.itemsAssigned}`
    + ` 赋值source命中`
    + ` ${rechargeRequestStats.sourceHit}`
    + ` 未命中`
    + ` ${rechargeRequestStats.sourceMissing}`
    + ` 未赋值 ${rechargeRequestStats.unassigned}`
    + ` 宿主缺失 ${rechargeRequestStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (recharge4366Stats) {
  const rd = recharge4366Data;
  console.log(`充值4366样本: case`
    + ` ${recharge4366Case}`
    + ` qr${rd.qrState}`
    + ` img显${rd.imgVisible}`
    + ` texture${rd.imgTextureSet}`
    + ` 残留${rd.residual}`);
  console.log(`充值4366赋值: 项`
    + ` ${recharge4366Stats.itemsAssigned}`
    + ` 赋值source命中`
    + ` ${recharge4366Stats.sourceHit}`
    + ` 未命中`
    + ` ${recharge4366Stats.sourceMissing}`
    + ` 未赋值 ${recharge4366Stats.unassigned}`
    + ` 宿主缺失 ${recharge4366Stats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rechargeQrCodeStats) {
  const rd = rechargeQrCodeData;
  console.log(`充值QRCode样本: case`
    + ` ${rechargeQrCodeCase}`
    + ` 渠道${rd.channel}`
    + ` qr${rd.qrState}`
    + ` img显${rd.imgVisible}`
    + ` texture${rd.imgTextureSet}`
    + ` link显${rd.linkVisible}`
    + ` x${rd.linkX}`
    + ` 残留${rd.residual}`);
  console.log(`充值QRCode赋值: 项`
    + ` ${rechargeQrCodeStats.itemsAssigned}`
    + ` 赋值source命中`
    + ` ${rechargeQrCodeStats.sourceHit}`
    + ` 未命中`
    + ` ${rechargeQrCodeStats.sourceMissing}`
    + ` 未赋值 ${rechargeQrCodeStats.unassigned}`
    + ` 宿主缺失 ${rechargeQrCodeStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rechargeQqStats) {
  const rd = rechargeQqData;
  console.log(`充值QQ样本: case`
    + ` ${rechargeQqCase}`
    + ` pf${rd.pfID}`
    + ` 档${rd.assignedCount}/${rd.rowCount}`
    + ` 缺组${rd.pfMissing}`
    + ` 溢出${rd.overflowCount}`
    + ` 首档${rd.slots[0].buttonLabel}`
    + ` 末档${rd.slots[7].buttonLabel}`);
  console.log(`充值QQ赋值: 槽`
    + ` ${rechargeQqStats.slotsAssigned}`
    + ` 未赋值 ${rechargeQqStats.unassigned}`
    + ` 宿主缺失 ${rechargeQqStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (rechargeF1Stats) {
  const rd = rechargeF1Data;
  console.log(`充值F1样本: case`
    + ` ${rechargeF1Case}`
    + ` pf${rd.pfID} view${rd.view}`
    + ` 档${rd.assignedCount}/${rd.rowCount}`
    + ` 显${rd.visibleCount}`
    + ` 死按钮${rd.deadButtonCount}`
    + ` 缺组${rd.pfMissing}`
    + ` 首档${rd.slots[0].buttonLabel}`
    + ` 末档${rd.slots[9].buttonLabel}`);
  console.log(`充值F1赋值: 槽`
    + ` ${rechargeF1Stats.slotsAssigned}`
    + ` 未赋值 ${rechargeF1Stats.unassigned}`
    + ` 宿主缺失 ${rechargeF1Stats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (forgeStats) {
  const fd = forgeData;
  console.log(`锻造样本: case`
    + ` ${forgeCase}`
    + ` 概率档${fd.probabilityID}`
    + ` 展示${fd.showItems.length}`
    + ` 奖励${fd.rewardState}`
    + `/${fd.rewardItems.length}`
    + ` 材料${fd.useMaterialText}`
    + ` 拥有${fd.curHaveText}`
    + ` txt_get显${fd.txtGetVisible}`
    + ` ruleId${fd.ruleId}`);
  console.log(`锻造赋值: 展示项`
    + ` ${forgeStats.showItems}`
    + ` 奖励项 ${forgeStats.rewardItems}`
    + ` source命中 ${forgeStats.sourceHit}`
    + ` 缺失 ${forgeStats.sourceMissing}`
    + ` 未赋值 ${forgeStats.unassigned}`
    + ` 宿主缺失 ${forgeStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (forgeRecordStats) {
  const fd = forgeRecordData;
  console.log(`锻造历史记录样本: case`
    + ` ${forgeRecordCase}`
    + ` 标题${fd.title}`
    + ` 条目${fd.items.length}`
    + ` 历史长${fd.historyLength}`
    + ` provider${fd.providerAssigned}`
    + ` 残留${fd.residual}`
    + ` 滚动条显${fd.scrollBarVisible}`);
  console.log(`锻造历史记录赋值: 条目`
    + ` ${forgeRecordStats.recordItems}`
    + ` source命中`
    + ` ${forgeRecordStats.sourceHit}`
    + ` 缺失`
    + ` ${forgeRecordStats.sourceMissing}`
    + ` 未赋值`
    + ` ${forgeRecordStats.unassigned}`
    + ` 宿主缺失 ${forgeRecordStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (forgeRecycleStats) {
  const fd = forgeRecycleData;
  console.log(`锻造回收样本: case`
    + ` ${forgeRecycleCase}`
    + ` 标题${fd.title}`
    + ` 条目${fd.items.length}`
    + ` ids${fd.ids.join(",")}`
    + ` 遮罩${fd.masked}`
    + ` 倒计时${fd.cdCount}`
    + ` 缺行${fd.missingConf}`);
  console.log(`锻造回收赋值: 条目`
    + ` ${forgeRecycleStats.recycleItems}`
    + ` source命中`
    + ` ${forgeRecycleStats.sourceHit}`
    + ` 缺失`
    + ` ${forgeRecycleStats.sourceMissing}`
    + ` 未赋值`
    + ` ${forgeRecycleStats.unassigned}`
    + ` 宿主缺失 ${forgeRecycleStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (forgeRefiningStats) {
  const fd = forgeRefiningData;
  console.log(`锻造洗炼样本: case`
    + ` ${forgeRefiningCase}`
    + ` 标题${fd.title}`
    + ` 页签${fd.tabIndex}`
    + ` 装备${fd.equipItems.length}`
    + ` 当前属性${fd.currAttrItems.length}`
    + ` 新属性${fd.newAttrItems.length}`
    + ` 材料${fd.costItems.length}`
    + ` 付费${fd.moneyItems.length}`
    + ` seletePos${fd.seletePos}`);
  console.log(`锻造洗炼赋值: 装备`
    + ` ${forgeRefiningStats.equipItems}`
    + ` 当前属性`
    + ` ${forgeRefiningStats.currAttrItems}`
    + ` 新属性`
    + ` ${forgeRefiningStats.newAttrItems}`
    + ` 材料`
    + ` ${forgeRefiningStats.costItems}`
    + ` 付费`
    + ` ${forgeRefiningStats.moneyItems}`
    + ` source命中`
    + ` ${forgeRefiningStats.sourceHit}`
    + ` 缺失`
    + ` ${forgeRefiningStats.sourceMissing}`
    + ` 未赋值`
    + ` ${forgeRefiningStats.unassigned}`
    + ` 宿主缺失 ${forgeRefiningStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (forgeUpStarStats) {
  const fd = forgeUpStarData;
  console.log(`锻造升星样本: case`
    + ` ${forgeUpStarCase}`
    + ` 标题${fd.title}`
    + ` 装备${fd.equipItems.length}`
    + ` 当前属性${fd.currAttrItems.length}`
    + ` 下一属性${fd.nextAttrItems.length}`
    + ` 材料${fd.costItems.length}`
    + ` 付费${fd.moneyItems.length}`
    + ` seletePos${fd.seletePos}`
    + ` 满星${fd.isMax}`
    + ` 结果${fd.outcome}`);
  console.log(`锻造升星赋值: 装备`
    + ` ${forgeUpStarStats.equipItems}`
    + ` 当前属性`
    + ` ${forgeUpStarStats.currAttrItems}`
    + ` 下一属性`
    + ` ${forgeUpStarStats.nextAttrItems}`
    + ` 材料`
    + ` ${forgeUpStarStats.costItems}`
    + ` 付费`
    + ` ${forgeUpStarStats.moneyItems}`
    + ` source命中`
    + ` ${forgeUpStarStats.sourceHit}`
    + ` 缺失`
    + ` ${forgeUpStarStats.sourceMissing}`
    + ` 未赋值`
    + ` ${forgeUpStarStats.unassigned}`
    + ` 宿主缺失 ${forgeUpStarStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (forgeSynthesisStats) {
  const fd = forgeSynthesisData;
  console.log(`锻造合成样本: case`
    + ` ${forgeSynthesisCase}`
    + ` 标题${fd.title}`
    + ` 页签${fd.tabs.length}`
    + ` 选中${fd.selectedTabId}`
    + `/${fd.selectedSec?.index ?? "落空"}`
    + ` Uitype${fd.uiType}`
    + ` 条目${fd.items.length}`
    + ` scroller1${fd.itemScroller1Visible}`
    + ` scroller2${fd.itemScroller2Visible}`
    + ` isVisible${fd.isVisibleVisible}`);
  console.log(`锻造合成赋值: 页签`
    + ` ${forgeSynthesisStats.tabItems}`
    + ` 子页签`
    + ` ${forgeSynthesisStats.secItems}`
    + ` 卡片`
    + ` ${forgeSynthesisStats.item2Items}`
    + ` 横条`
    + ` ${forgeSynthesisStats.itemItems}`
    + ` 材料行`
    + ` ${forgeSynthesisStats.costItems}`
    + ` 红点`
    + ` ${forgeSynthesisStats.redDots}`
    + ` source命中`
    + ` ${forgeSynthesisStats.sourceHit}`
    + ` 缺失`
    + ` ${forgeSynthesisStats.sourceMissing}`
    + ` 未赋值`
    + ` ${forgeSynthesisStats.unassigned}`
    + ` 宿主缺失 ${forgeSynthesisStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (forgeWinStats) {
  const fd = forgeWinData;
  console.log(`锻造父壳样本: case`
    + ` ${forgeWinCase}`
    + ` 标题${fd.title}`
    + ` ruleTips显${fd.ruleTipsVisible}`
    + `/id${fd.ruleId}`
    + ` 子${fd.childSkin}`
    + ` 装备${fd.child.equipItems.length}`
    + ` 关闭${fd.closed}`
    + ` 重开抛错${fd.reopenThrew}`
    + ` 帧销毁${fd.frameDestroyed}`);
  console.log(`锻造父壳赋值: 子节点`
    + ` ${forgeWinStats.subNodes}`
    + ` 装备`
    + ` ${forgeWinStats.equipItems}`
    + ` source命中`
    + ` ${forgeWinStats.sourceHit}`
    + ` 缺失`
    + ` ${forgeWinStats.sourceMissing}`
    + ` 壳未赋值`
    + ` ${forgeWinStats.shellUnassigned}`
    + ` 子未赋值`
    + ` ${forgeWinStats.childUnassigned}`
    + ` 未赋值`
    + ` ${forgeWinStats.unassigned}`
    + ` 宿主缺失 ${forgeWinStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (baptismWinStats) {
  const fd = baptismWinData;
  console.log(`洗炼父壳样本: case`
    + ` ${baptismWinCase}`
    + ` 标题${fd.title}`
    + ` name${fd.name}`
    + ` ruleTips显${fd.ruleTipsVisible}`
    + `/id${fd.ruleId}`
    + ` 子${fd.childSkin}`
    + ` 装备${fd.child.equipItems.length}`
    + ` 关闭${fd.closed}`
    + ` 重开抛错${fd.reopenThrew}`
    + ` 帧销毁${fd.frameDestroyed}`);
  console.log(`洗炼父壳赋值: 子节点`
    + ` ${baptismWinStats.subNodes}`
    + ` 装备`
    + ` ${baptismWinStats.equipItems}`
    + ` source命中`
    + ` ${baptismWinStats.sourceHit}`
    + ` 缺失`
    + ` ${baptismWinStats.sourceMissing}`
    + ` 壳未赋值`
    + ` ${baptismWinStats.shellUnassigned}`
    + ` 子未赋值`
    + ` ${baptismWinStats.childUnassigned}`
    + ` 未赋值`
    + ` ${baptismWinStats.unassigned}`
    + ` 宿主缺失 ${baptismWinStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsSkillDescStats) {
  const fd = tipsSkillDescData;
  console.log(`技能tip样本: case`
    + ` ${tipsSkillDescCase}`
    + ` cond行${fd.condLines.length}`
    + ` 槽${fd.condSlots}`
    + ` 位置${fd.x},${fd.y}`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`
    + ` 文案${JSON.stringify(fd.text)}`);
  console.log(`技能tip赋值: 文案赋值`
    + ` ${tipsSkillDescStats.textAssigned}`
    + ` source命中`
    + ` ${tipsSkillDescStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsSkillDescStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsSkillDescStats.unassigned}`
    + ` 宿主缺失 ${tipsSkillDescStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsMoneyStats) {
  const fd = tipsMoneyData;
  console.log(`货币tip样本: case`
    + ` ${tipsMoneyCase}`
    + ` 段${fd.segments.length}`
    + ` 位置${fd.x},${fd.y}`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`
    + ` 文案${JSON.stringify(fd.text)}`);
  console.log(`货币tip赋值: 文案赋值`
    + ` ${tipsMoneyStats.textAssigned}`
    + ` source命中`
    + ` ${tipsMoneyStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsMoneyStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsMoneyStats.unassigned}`
    + ` 宿主缺失 ${tipsMoneyStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsBuffStats) {
  const fd = tipsBuffData;
  console.log(`buffTip样本: case`
    + ` ${tipsBuffCase}`
    + ` 位置${fd.x},${fd.y}`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`
    + ` 文案${JSON.stringify(fd.text)}`);
  console.log(`buffTip赋值: 文案赋值`
    + ` ${tipsBuffStats.textAssigned}`
    + ` source命中`
    + ` ${tipsBuffStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsBuffStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsBuffStats.unassigned}`
    + ` 宿主缺失 ${tipsBuffStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsDropStats) {
  const fd = tipsDropData;
  console.log(`dropTip样本: case`
    + ` ${tipsDropCase}`
    + ` 位置${fd.x},${fd.y}`
    + ` 居中${fd.centerOffset}`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`
    + ` 文案${JSON.stringify(fd.text)}`);
  console.log(`dropTip赋值: 文案赋值`
    + ` ${tipsDropStats.textAssigned}`
    + ` 段${tipsDropStats.segmentCount}`
    + ` source命中`
    + ` ${tipsDropStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsDropStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsDropStats.unassigned}`
    + ` 宿主缺失 ${tipsDropStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsLookRewardsStats) {
  const fd = tipsLookRewardsData;
  console.log(`lookRewardsTip样本: case`
    + ` ${tipsLookRewardsCase}`
    + ` 位置${fd.x},${fd.y}`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`
    + ` 文案${JSON.stringify(fd.text)}`);
  console.log(`lookRewardsTip赋值: 文案赋值`
    + ` ${tipsLookRewardsStats.textAssigned}`
    + ` 段${tipsLookRewardsStats.segmentCount}`
    + ` source命中`
    + ` ${tipsLookRewardsStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsLookRewardsStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsLookRewardsStats.unassigned}`
    + ` 宿主缺失 ${tipsLookRewardsStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsSoldierSoulStats) {
  const fd = tipsSoldierSoulData;
  console.log(`soldierSoulTip样本: case`
    + ` ${tipsSoldierSoulCase}`
    + ` 名称${JSON.stringify(fd.nameText)}`
    + ` 星${fd.starCount}`
    + ` 星组y${fd.starGrpY}`
    + ` 位置${fd.x},${fd.y}`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`
    + ` bind文案${JSON.stringify(fd.bindText)}`);
  console.log(`soldierSoulTip赋值: 名称赋值`
    + ` ${tipsSoldierSoulStats.nameAssigned}`
    + ` bind赋值`
    + ` ${tipsSoldierSoulStats.bindAssigned}`
    + ` 段${tipsSoldierSoulStats.segmentCount}`
    + ` 星行${tipsSoldierSoulStats.starRowCount}`
    + ` source命中`
    + ` ${tipsSoldierSoulStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsSoldierSoulStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsSoldierSoulStats.unassigned}`
    + ` 宿主缺失 ${tipsSoldierSoulStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsActorStats) {
  const fd = tipsActorData;
  console.log(`actorTip样本: case`
    + ` ${tipsActorCase}`
    + ` cur${fd.curStr}`
    + ` tar${fd.tarStr}`
    + ` 图${fd.jobSource}`
    + ` 数字${fd.digitCount}`
    + ` tween${fd.tweenTotalMs}ms`
    + ` 关闭定时${fd.closeTimerMs}`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`);
  console.log(`actorTip赋值: 数字`
    + ` ${tipsActorStats.digitCount}`
    + ` 新位`
    + ` ${tipsActorStats.newDigitCount}`
    + ` jobImg`
    + ` ${tipsActorStats.jobImgCount}`
    + ` bg${tipsActorStats.bgCount}`
    + ` fireMc`
    + ` ${tipsActorStats.fireMcPresent}`
    + ` source命中`
    + ` ${tipsActorStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsActorStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsActorStats.unassigned}`
    + ` 宿主缺失 ${tipsActorStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsBossRefreshStats) {
  const fd = tipsBossRefreshData;
  console.log(`bossRefreshTip样本: case`
    + ` ${tipsBossRefreshCase}`
    + ` ${fd.itemName}`
    + ` 图${fd.iconSource}`
    + ` 标题${fd.labTitle}`
    + ` 勾选${fd.checkBoxSelected}`
    + ` 提示${fd.isShowTip}`
    + ` tween${fd.tweenTotalMs}ms`
    + ` 关闭${fd.closed}`
    + ` 抛错${fd.threw}`);
  console.log(`bossRefreshTip赋值: 图标赋`
    + ` ${tipsBossRefreshStats.iconAssigned}`
    + ` 名赋`
    + ` ${tipsBossRefreshStats.nameAssigned}`
    + ` 图标命中`
    + ` ${tipsBossRefreshStats.iconHit}`
    + ` 重绑`
    + ` ${tipsBossRefreshStats.checkBindCount}`
    + ` 监听`
    + ` ${tipsBossRefreshStats.listenerAdds}`
    + `/${tipsBossRefreshStats.listenerRemoves}`
    + ` source命中`
    + ` ${tipsBossRefreshStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsBossRefreshStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsBossRefreshStats.unassigned}`
    + ` 宿主缺失 ${tipsBossRefreshStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsUseItemStats) {
  const fd = tipsUseItemData;
  console.log(`useItemTip样本: case`
    + ` ${tipsUseItemCase}`
    + ` ${fd.itemName}`
    + ` 图${fd.iconSource}`
    + ` 色${fd.itemNameColor}`
    + ` 标题${fd.labTitle}`
    + ` 按钮${fd.dressLabel}`
    + ` 倒计时${fd.autoDress}`
    + ` tween${fd.tweenTotalMs}ms`
    + ` 关闭${fd.closed}`);
  console.log(`useItemTip赋值: 图标赋`
    + ` ${tipsUseItemStats.iconAssigned}`
    + ` 名赋`
    + ` ${tipsUseItemStats.nameAssigned}`
    + ` 图标命中`
    + ` ${tipsUseItemStats.iconHit}`
    + ` 监听`
    + ` ${tipsUseItemStats.listenerAdds}`
    + `/${tipsUseItemStats.listenerRemoves}`
    + ` source命中`
    + ` ${tipsUseItemStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsUseItemStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsUseItemStats.unassigned}`
    + ` 宿主缺失 ${tipsUseItemStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsUseItem2Stats) {
  const fd = tipsUseItem2Data;
  console.log(`useItemTip2样本: case`
    + ` ${tipsUseItem2Case}`
    + ` ${fd.labTitle}`
    + ` 图${fd.iconSource}`
    + ` 色${fd.labTitleColor}`
    + ` 数量${fd.lbCount}`
    + `/${fd.itemNum}`
    + ` 按钮${fd.dressLabel}`
    + ` 倒计时${fd.autoDress}`
    + ` tween${fd.tweenTotalMs}ms`
    + ` 关闭${fd.closed}`);
  console.log(`useItemTip2赋值: 图标赋`
    + ` ${tipsUseItem2Stats.iconAssigned}`
    + ` 标题赋`
    + ` ${tipsUseItem2Stats.titleAssigned}`
    + ` 数量赋`
    + ` ${tipsUseItem2Stats.countAssigned}`
    + ` 图标命中`
    + ` ${tipsUseItem2Stats.iconHit}`
    + ` 监听`
    + ` ${tipsUseItem2Stats.listenerAdds}`
    + `/${tipsUseItem2Stats.listenerRemoves}`
    + ` source命中`
    + ` ${tipsUseItem2Stats.sourceHit}`
    + ` 缺失`
    + ` ${tipsUseItem2Stats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsUseItem2Stats.unassigned}`
    + ` 宿主缺失 ${tipsUseItem2Stats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsGoodEquipStats) {
  const fd = tipsGoodEquipData;
  console.log(`goodEquipTip样本: case`
    + ` ${tipsGoodEquipCase}`
    + ` ${fd.itemName}`
    + ` 图${fd.iconSource}`
    + ` 色${fd.itemNameColor}`
    + ` 按钮${fd.dressLabel}`
    + ` 倒计时${fd.autoDress}`
    + ` 高战力${fd.highPower}`
    + ` 自动穿${fd.autoWear
        ?.sendWearEquip ?? "无"}`
    + ` tween${fd.tweenTotalMs}ms`
    + ` 关闭${fd.closed}`);
  console.log(`goodEquipTip赋值: 图标赋`
    + ` ${tipsGoodEquipStats.iconAssigned}`
    + ` 名赋`
    + ` ${tipsGoodEquipStats.nameAssigned}`
    + ` 图标命中`
    + ` ${tipsGoodEquipStats.iconHit}`
    + ` 监听`
    + ` ${tipsGoodEquipStats.listenerAdds}`
    + `/${tipsGoodEquipStats.listenerRemoves}`
    + ` source命中`
    + ` ${tipsGoodEquipStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsGoodEquipStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsGoodEquipStats.unassigned}`
    + ` 宿主缺失 ${tipsGoodEquipStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsEquipFashionStats) {
  const fd = tipsEquipFashionData;
  console.log(`fashionTip样本: case`
    + ` ${tipsEquipFashionCase}`
    + ` ${fd.nameText}`
    + ` 分支${fd.branch}`
    + ` 图${fd.fashionImgSource}`
    + ` 底${fd.imgBgSource}`
    + `/${fd.imgBgVisible}`
    + ` 拆分${fd.splitBtn?.label ?? "无"}`
    + `@${fd.splitBtn?.x ?? "-"}`
    + ` 使用${fd.useItemBtn?.label ?? "无"}`
    + `@${fd.useItemBtn?.x ?? "-"}`
    + ` 关闭${fd.closed}`);
  console.log(`fashionTip赋值: 名赋`
    + ` ${tipsEquipFashionStats.nameAssigned}`
    + ` bind赋`
    + ` ${tipsEquipFashionStats.bindAssigned}`
    + ` 图赋`
    + ` ${tipsEquipFashionStats.fashionAssigned}`
    + ` 图命中`
    + ` ${tipsEquipFashionStats.fashionHit}`
    + ` 底命中`
    + ` ${tipsEquipFashionStats.imgBgHit}`
    + ` source命中`
    + ` ${tipsEquipFashionStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsEquipFashionStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsEquipFashionStats.unassigned}`
    + ` 宿主缺失 ${tipsEquipFashionStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsInsuffResourcesStats) {
  const fd = tipsInsuffResourcesData;
  console.log(`insuffTip样本: case`
    + ` ${tipsInsuffResourcesCase}`
    + ` 类型${fd.moneyType}`
    + ` 分支${fd.branch}`
    + ` 文案${fd.text}`
    + ` goto${fd.gotoLabel}`
    + ` 关闭${fd.closed}`);
  console.log(`insuffTip赋值: 文赋`
    + ` ${tipsInsuffResourcesStats.textAssigned}`
    + ` 段${tipsInsuffResourcesStats.segmentCount}`
    + ` source命中`
    + ` ${tipsInsuffResourcesStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsInsuffResourcesStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsInsuffResourcesStats.unassigned}`
    + ` 宿主缺失 ${tipsInsuffResourcesStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsEquipContrastStats) {
  const fd = tipsEquipContrastData;
  console.log(`contrastTip样本: case`
    + ` ${tipsEquipContrastCase}`
    + ` 左${fd.left.nameText}`
    + ` 右${fd.right.nameText}`
    + ` 分支${fd.branch}`
    + ` 星行${fd.left.starRows.length}`
    + `/${fd.right.starRows.length}`);
  console.log(`contrastTip赋值: 名赋`
    + ` ${tipsEquipContrastStats.nameAssigned}`
    + ` 文赋${tipsEquipContrastStats.bindAssigned}`
    + ` source命中`
    + ` ${tipsEquipContrastStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsEquipContrastStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsEquipContrastStats.unassigned}`
    + ` 宿主缺失 ${tipsEquipContrastStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsStarLevelStats) {
  const fd = tipsStarLevelData;
  console.log(`starLevel样本: case`
    + ` ${tipsStarLevelCase}`
    + ` 图${fd.source}`
    + ` 可见${fd.visible}`
    + ` 分支${fd.branch}`
    + ` 星行${fd.row?.count ?? "-"}`);
  console.log(`starLevel赋值: 图赋`
    + ` ${tipsStarLevelStats.imgAssigned}`
    + ` 显赋${tipsStarLevelStats.visAssigned}`
    + ` source命中`
    + ` ${tipsStarLevelStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsStarLevelStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsStarLevelStats.unassigned}`
    + ` 宿主缺失 ${tipsStarLevelStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsAttrItemStats) {
  const fd = tipsAttrItemData;
  console.log(`attrItem样本: case`
    + ` ${tipsAttrItemCase}`
    + ` 图${fd.strSource}`
    + ` 值${fd.valueText}`
    + ` 分支${fd.branch}`);
  console.log(`attrItem赋值: source命中`
    + ` ${tipsAttrItemStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsAttrItemStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsAttrItemStats.unassigned}`
    + ` 宿主缺失 ${tipsAttrItemStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (tipsEquipStats) {
  const fd = tipsEquipData;
  console.log(`equip样本: case`
    + ` ${tipsEquipCase}`
    + ` 名${fd.nameText}`
    + ` 底${fd.imgBgSource}`
    + ` 特效${fd.itemMcEff ?? "-"}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`equip赋值: source命中`
    + ` ${tipsEquipStats.sourceHit}`
    + ` 缺失`
    + ` ${tipsEquipStats.sourceMissing}`
    + ` 未赋值`
    + ` ${tipsEquipStats.unassigned}`
    + ` 宿主缺失 ${tipsEquipStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (getPropsStats) {
  const fd = getPropsData;
  console.log(`getProps样本: case`
    + ` ${getPropsCase}`
    + ` 标题${fd.title}`
    + ` 描述${fd.descText}`
    + ` 途径${fd.items.length}`
    + ` 帧${fd.frameState ?? "-"}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`getProps赋值: source命中`
    + ` ${getPropsStats.sourceHit}`
    + ` 缺失`
    + ` ${getPropsStats.sourceMissing}`
    + ` 列表项`
    + ` ${getPropsStats.listItems}`
    + ` 未赋值`
    + ` ${getPropsStats.unassigned}`
    + ` 宿主缺失 ${getPropsStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (giftSelectStats) {
  const fd = giftSelectData;
  console.log(`giftSelect样本: case`
    + ` ${giftSelectCase}`
    + ` 标题${fd.title}`
    + ` 条目${fd.items.length}`
    + ` 选中${fd.lastSelected}`
    + ` curIndex${fd.curItemData?.index ?? "-"}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`giftSelect赋值: source命中`
    + ` ${giftSelectStats.sourceHit}`
    + ` 缺失`
    + ` ${giftSelectStats.sourceMissing}`
    + ` 列表项`
    + ` ${giftSelectStats.listItems}`
    + ` 未赋值`
    + ` ${giftSelectStats.unassigned}`
    + ` 宿主缺失 ${giftSelectStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (giftShowStats) {
  const fd = giftShowData;
  console.log(`giftShow样本: case`
    + ` ${giftShowCase}`
    + ` 标题${fd.title}`
    + ` 条目${fd.items.length}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`giftShow赋值: source命中`
    + ` ${giftShowStats.sourceHit}`
    + ` 缺失`
    + ` ${giftShowStats.sourceMissing}`
    + ` 列表项`
    + ` ${giftShowStats.listItems}`
    + ` 未赋值`
    + ` ${giftShowStats.unassigned}`
    + ` 宿主缺失 ${giftShowStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}

if (commonDialogStats) {
  const fd = commonDialogData;
  console.log(`commonDialog样本: case`
    + ` ${commonDialogCase}`
    + ` 标题${fd.titleText}`
    + ` mask${fd.maskWidth}x${fd.maskHeight}`
    + ` close可见${fd.closeVisible}`
    + ` close绑${fd.closeBindCount}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`commonDialog赋值: source命中`
    + ` ${commonDialogStats.sourceHit}`
    + ` 缺失`
    + ` ${commonDialogStats.sourceMissing}`
    + ` 未赋值`
    + ` ${commonDialogStats.unassigned}`
    + ` 宿主缺失 ${commonDialogStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (commonTarBtnStats) {
  const fd = commonTarBtnData;
  console.log(`commonTarBtn样本: case`
    + ` ${commonTarBtnCase}`
    + ` 皮肤${fd.skinName}`
    + ` txtIcon${fd.txtIcon1Source}/${fd.txtIcon2Source}`
    + ` 状态${fd.state}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`commonTarBtn赋值: source命中`
    + ` ${commonTarBtnStats.sourceHit}`
    + ` 缺失`
    + ` ${commonTarBtnStats.sourceMissing}`
    + ` 未赋值`
    + ` ${commonTarBtnStats.unassigned}`
    + ` 宿主缺失 ${commonTarBtnStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (circleTipsStats) {
  const fd = circleTipsData;
  console.log(`circleTips样本: case`
    + ` ${circleTipsCase}`
    + ` 皮肤${fd.skinName}`
    + ` 特效${fd.effFile}播${fd.effPlayCount}`
    + ` 热区绑${fd.closeBindCount}`
    + ` 红${fd.lastRed}弹窗${fd.tipsAction}`
    + ` 角色窗${fd.roleViewAction}`
    + ` 冷却至${fd.cdUntil}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`circleTips赋值: source命中`
    + ` ${circleTipsStats.sourceHit}`
    + ` 缺失`
    + ` ${circleTipsStats.sourceMissing}`
    + ` 未赋值`
    + ` ${circleTipsStats.unassigned}`
    + ` 宿主缺失 ${circleTipsStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (commonViewStats) {
  const fd = commonViewData;
  console.log(`commonView样本: case`
    + ` ${commonViewCase}`
    + ` 宿主${fd.className}`
    + ` 标题${fd.title}`
    + ` 左钮${fd.btnCofimLabel}`
    + ` 右钮${fd.btnCloseLabel}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`commonView赋值: source命中`
    + ` ${commonViewStats.sourceHit}`
    + ` 缺失`
    + ` ${commonViewStats.sourceMissing}`
    + ` 未赋值`
    + ` ${commonViewStats.unassigned}`
    + ` 宿主缺失 ${commonViewStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (versionUpdateStats) {
  const fd = versionUpdateData;
  console.log(`versionUpdate样本: case`
    + ` ${versionUpdateCase}`
    + ` 宿主${fd.className}`
    + ` 标题${fd.title}`
    + ` 钮${fd.btnLabel}`
    + ` 行动${fd.action}`
    + ` reload${fd.reloadCount}`
    + ` 穿透${fd.fallthroughDefault}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`versionUpdate赋值: source命中`
    + ` ${versionUpdateStats.sourceHit}`
    + ` 缺失`
    + ` ${versionUpdateStats.sourceMissing}`
    + ` 未赋值`
    + ` ${versionUpdateStats.unassigned}`
    + ` 宿主缺失 ${versionUpdateStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (activityCommonStats) {
  const fd = activityCommonData;
  console.log(`activityCommon样本: case`
    + ` ${activityCommonCase}`
    + ` 宿主${fd.className}`
    + ` 标题${fd.title}`
    + ` 钮${fd.btnLabel}`
    + ` actID${fd.actID}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`activityCommon赋值: source命中`
    + ` ${activityCommonStats.sourceHit}`
    + ` 缺失`
    + ` ${activityCommonStats.sourceMissing}`
    + ` 未赋值`
    + ` ${activityCommonStats.unassigned}`
    + ` 宿主缺失 ${activityCommonStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (yyFuliStats) {
  const fd = yyFuliData;
  console.log(`yyFuli样本: case`
    + ` ${yyFuliCase}`
    + ` 宿主${fd.className}`
    + ` 子钮${fd.buttons.map(
        (b) => b.type).join("/") || "无"}`
    + ` 跳过${fd.skipped.join("/") || "无"}`
    + ` 红${fd.redReturn}`
    + ` 父红${fd.parentRedVisible}`
    + ` 展开${fd.iconGrpVisible}`
    + ` YYClick${fd.yyClick}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`yyFuli赋值: source命中`
    + ` ${yyFuliStats.sourceHit}`
    + ` 缺失`
    + ` ${yyFuliStats.sourceMissing}`
    + ` 未赋值`
    + ` ${yyFuliStats.unassigned}`
    + ` 宿主缺失 ${yyFuliStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (yyWxGiftStats) {
  const fd = yyWxGiftData;
  console.log(`yyWxGift样本: case`
    + ` ${yyWxGiftCase}`
    + ` 宿主${fd.className}`
    + ` 奖励${fd.itemData?.id ?? "无"}`
    + ` 输入${JSON.stringify(fd.cdKeyText)}`
    + ` 发送${fd.sendCount}`
    + ` 末发${JSON.stringify(fd.lastSent)}`
    + ` 提示${fd.tip ?? "无"}`
    + ` payResult${fd.payResult}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`yyWxGift赋值: source命中`
    + ` ${yyWxGiftStats.sourceHit}`
    + ` 缺失`
    + ` ${yyWxGiftStats.sourceMissing}`
    + ` 未赋值`
    + ` ${yyWxGiftStats.unassigned}`
    + ` 宿主缺失 ${yyWxGiftStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (yyLobbyStats) {
  const fd = yyLobbyData;
  console.log(`yyLobby样本: case`
    + ` ${yyLobbyCase}`
    + ` 宿主${fd.className}`
    + ` 页签${fd.curIndex}`
    + ` 行${fd.otherData.length}`
    + ` 新手${fd.noviceListData?.length ?? "无"}`
    + ` 钮${fd.receiveBtnState}`
    + ` 发送${fd.sendCount}`
    + ` 末发${fd.lastSend ?? "无"}`
    + ` 提示${fd.tip ?? "无"}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`yyLobby赋值: source命中`
    + ` ${yyLobbyStats.sourceHit}`
    + ` 缺失`
    + ` ${yyLobbyStats.sourceMissing}`
    + ` 未赋值`
    + ` ${yyLobbyStats.unassigned}`
    + ` 宿主缺失 ${yyLobbyStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (yyMemberStats) {
  const fd = yyMemberData;
  console.log(`yyMember样本: case`
    + ` ${yyMemberCase}`
    + ` 宿主${fd.className}`
    + ` 页签${fd.curIndex}`
    + ` tabBar${fd.tabBarSelected}`
    + ` 等级图${fd.yyLvSource}`
    + ` 红点${fd.redPointVisible}`
    + ` 发送${fd.sendCount}`
    + ` 末发${fd.lastSend ?? "无"}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`yyMember赋值: source命中`
    + ` ${yyMemberStats.sourceHit}`
    + ` 缺失`
    + ` ${yyMemberStats.sourceMissing}`
    + ` 未赋值`
    + ` ${yyMemberStats.unassigned}`
    + ` 宿主缺失 ${yyMemberStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (yyChaoWanStats) {
  const fd = yyChaoWanData;
  console.log(`yyChaoWan样本: case`
    + ` ${yyChaoWanCase}`
    + ` 宿主${fd.className}`
    + ` 页签${fd.curIndex}`
    + ` 等级${fd.chaowanLvText}`
    + ` 红点${fd.tabBarReds}`
    + ` 发送${fd.sendCount}`
    + ` 末发${fd.lastSend ?? "无"}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`yyChaoWan赋值: source命中`
    + ` ${yyChaoWanStats.sourceHit}`
    + ` 缺失`
    + ` ${yyChaoWanStats.sourceMissing}`
    + ` 未赋值`
    + ` ${yyChaoWanStats.unassigned}`
    + ` 宿主缺失 ${yyChaoWanStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (qqLobbyStats) {
  const fd = qqLobbyData;
  console.log(`qqLobby样本: case`
    + ` ${qqLobbyCase}`
    + ` 宿主${fd.className}`
    + ` 页签${fd.curIndex}`
    + ` 标题${fd.noviceTitleSource}`
    + ` 红点${fd.tabBarReds}`
    + ` 发送${fd.sendCount}`
    + ` 末发${fd.lastSend ?? "无"}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`qqLobby赋值: source命中`
    + ` ${qqLobbyStats.sourceHit}`
    + ` 缺失`
    + ` ${qqLobbyStats.sourceMissing}`
    + ` 未赋值`
    + ` ${qqLobbyStats.unassigned}`
    + ` 宿主缺失 ${qqLobbyStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (fuli360Stats) {
  const fd = fuli360Data;
  console.log(`fuli360样本: case`
    + ` ${fuli360Case}`
    + ` 宿主${fd.className}`
    + ` 认证get显${fd.attGetVisible}`
    + ` 已领图${fd.attReceiveVisible}`
    + ` 认证红点${fd.attRedVisible}`
    + ` 大玩家开${fd.dawOpen}`
    + ` 自动关${fd.dawAutoClosed}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`fuli360赋值: source命中`
    + ` ${fuli360Stats.sourceHit}`
    + ` 缺失`
    + ` ${fuli360Stats.sourceMissing}`
    + ` 未赋值`
    + ` ${fuli360Stats.unassigned}`
    + ` 子节点${fuli360Stats.subNodes}`
    + ` 宿主缺失`
    + ` ${fuli360Stats.hostMissing.join(",") || "无"}`);
}
if (fuli7gameStats) {
  const fd = fuli7gameData;
  console.log(`fuli7game样本: case`
    + ` ${fuli7gameCase}`
    + ` 宿主${fd.className}`
    + ` need${Number.isNaN(fd.need) ? "NaN" : fd.need}`
    + ` lab显${fd.labVisible}`
    + ` qq显${fd.qqVisible}`
    + ` 灰化${fd.copyGray}`
    + ` 微信开${fd.wxOpen}`
    + ` 自动关${fd.wxAutoClosed}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`fuli7game赋值: source命中`
    + ` ${fuli7gameStats.sourceHit}`
    + ` 缺失`
    + ` ${fuli7gameStats.sourceMissing}`
    + ` 未赋值`
    + ` ${fuli7gameStats.unassigned}`
    + ` 子节点${fuli7gameStats.subNodes}`
    + ` 宿主缺失`
    + ` ${fuli7gameStats.hostMissing.join(",") || "无"}`);
}
if (fuliSogouStats) {
  const fd = fuliSogouData;
  console.log(`fulisogou样本: case`
    + ` ${fuliSogouCase}`
    + ` 宿主${fd.className}`
    + ` need${Number.isNaN(fd.need) ? "NaN" : fd.need}`
    + ` lab显${fd.labVisible}`
    + ` qq显${fd.qqVisible}`
    + ` 灰化${fd.copyGray}`
    + ` 微信开${fd.wxOpen}`
    + ` 自动关${fd.wxAutoClosed}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`fulisogou赋值: source命中`
    + ` ${fuliSogouStats.sourceHit}`
    + ` 缺失`
    + ` ${fuliSogouStats.sourceMissing}`
    + ` 未赋值`
    + ` ${fuliSogouStats.unassigned}`
    + ` 子节点${fuliSogouStats.subNodes}`
    + ` 宿主缺失`
    + ` ${fuliSogouStats.hostMissing.join(",") || "无"}`);
}
if (fuliSogouMicroStats) {
  const fd = fuliSogouMicroData;
  console.log(`fulisogoumicro样本: case`
    + ` ${fuliSogouMicroCase}`
    + ` 宿主${fd.className}`
    + ` flag${fd.microGiftFlag}`
    + ` 领取显${fd.receiveVisible}`
    + ` 下载显${fd.microDownVisible}`
    + ` 红点${fd.redVisible}`
    + ` 已领图${fd.receiveImgVisible}`
    + ` 奖励${fd.rewardCount}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`fulisogoumicro赋值: source命中`
    + ` ${fuliSogouMicroStats.sourceHit}`
    + ` 缺失`
    + ` ${fuliSogouMicroStats.sourceMissing}`
    + ` 未赋值`
    + ` ${fuliSogouMicroStats.unassigned}`
    + ` 子节点${fuliSogouMicroStats.subNodes}`
    + ` 宿主缺失`
    + ` ${fuliSogouMicroStats.hostMissing.join(",") || "无"}`);
}
if (ku25SuperVipStats) {
  const fd = ku25SuperVipData;
  console.log(`ku25supervip样本: case`
    + ` ${ku25SuperVipCase}`
    + ` 宿主${fd.className}`
    + ` limit${fd.showLimit}`
    + ` qq显${fd.qqVisible}`
    + ` 提示${fd.tip}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`ku25supervip赋值: source命中`
    + ` ${ku25SuperVipStats.sourceHit}`
    + ` 缺失`
    + ` ${ku25SuperVipStats.sourceMissing}`
    + ` 未赋值`
    + ` ${ku25SuperVipStats.unassigned}`
    + ` 子节点${ku25SuperVipStats.subNodes}`
    + ` 宿主缺失`
    + ` ${ku25SuperVipStats.hostMissing.join(",") || "无"}`);
}
if (vipCodeStats) {
  const fd = vipCodeData;
  console.log(`vipcode样本: case`
    + ` ${vipCodeCase}`
    + ` 宿主${fd.className}`
    + ` 绑钮${fd.boundClose}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`vipcode赋值: source命中`
    + ` ${vipCodeStats.sourceHit}`
    + ` 缺失`
    + ` ${vipCodeStats.sourceMissing}`
    + ` 未赋值`
    + ` ${vipCodeStats.unassigned}`
    + ` 子节点${vipCodeStats.subNodes}`
    + ` 宿主缺失`
    + ` ${vipCodeStats.hostMissing.join(",") || "无"}`);
}
if (qqVipFuLiStats) {
  const fd = qqVipFuLiData;
  console.log(`qqVipFuLi样本: case`
    + ` ${qqVipFuLiCase}`
    + ` 宿主${fd.className}`
    + ` need${fd.need}`
    + ` lab显${fd.labVisible}`
    + ` qq显${fd.qqLabelVisible}`
    + ` 灰化${fd.copyGray}/${fd.codeGray}`
    + ` 子窗${fd.codeViewOpen}`
    + ` 行动${fd.action}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`qqVipFuLi赋值: source命中`
    + ` ${qqVipFuLiStats.sourceHit}`
    + ` 缺失`
    + ` ${qqVipFuLiStats.sourceMissing}`
    + ` 未赋值`
    + ` ${qqVipFuLiStats.unassigned}`
    + ` 子节点${qqVipFuLiStats.subNodes}`
    + ` 宿主缺失 ${qqVipFuLiStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (gaimItemStats) {
  const fd = gaimItemData;
  console.log(`gaimItem样本: case`
    + ` ${gaimItemCase}`
    + ` 物品${fd.itemNameText}`
    + ` 描述${fd.descText}`
    + ` 途径${fd.items.length}`
    + ` 购买组${fd.buyGrpVisible}`
    + ` 数量${fd.curNum}/${fd.maxNum}`
    + ` 分支${fd.branch}`
    + ` 抛错${fd.threw}`
    + ` pending${fd.pendingSegments.join(",") || "无"}`);
  console.log(`gaimItem赋值: source命中`
    + ` ${gaimItemStats.sourceHit}`
    + ` 缺失`
    + ` ${gaimItemStats.sourceMissing}`
    + ` 列表项`
    + ` ${gaimItemStats.listItems}`
    + ` 未赋值`
    + ` ${gaimItemStats.unassigned}`
    + ` 宿主缺失 ${gaimItemStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (recycleWinStats) {
  const fd = recycleWinData;
  console.log(`回收父壳样本: case`
    + ` ${recycleWinCase}`
    + ` 标题${fd.title}`
    + ` idx${fd.idx}`
    + ` 页签${fd.tabs.map(
        (t) => t.data).join(",")}`
    + ` 回收子建${fd.recycleCreated}`
    + `/显${fd.recycleVisible}`
    + ` 合成子建${fd.synthesisCreated}`
    + `/显${fd.synthesisVisible}`
    + ` 关闭${fd.closed}`
    + ` 帧销毁${fd.frameDestroyed}`);
  console.log(`回收父壳赋值: 子节点`
    + ` ${recycleWinStats.subNodes}`
    + ` 页签项`
    + ` ${recycleWinStats.tabItems}`
    + ` 回收条目`
    + ` ${recycleWinStats.recycleItems}`
    + ` 合成页签`
    + ` ${recycleWinStats.synthesisTabs}`
    + ` source命中`
    + ` ${recycleWinStats.sourceHit}`
    + ` 缺失`
    + ` ${recycleWinStats.sourceMissing}`
    + ` 壳未赋值`
    + ` ${recycleWinStats.shellUnassigned}`
    + ` 子未赋值`
    + ` ${recycleWinStats.childUnassigned}`
    + ` 未赋值`
    + ` ${recycleWinStats.unassigned}`
    + ` 宿主缺失 ${recycleWinStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
if (vipStats) {
  const vd = vipData;
  console.log(`VIP样本: case ${vipCase}`
    + ` myLv${vd.myLv ?? "未知"}`
    + ` max${vd.maxLv ?? "未知"}`
    + ` show${vd.showLv} title${vd.titleLv ?? "未知"}`
    + ` 奖励${vipStats.awardItems}`
    + ` 特权行${vipStats.privilegeItems}`
    + ` need「${vd.needMoney?.text ?? "未赋值"}」`
    + ` bar${vd.barLabel ?? "未赋值"}`
    + ` gaim差${vd.gaim?.buyNum ?? "未赋值"}`
    + ` conf ${JSON.stringify(vd.sampleConf)}`);
  console.log(`VIP赋值: 赋值source命中`
    + ` ${vipStats.sourceHit}`
    + ` 未命中 ${vipStats.sourceMissing}`
    + ` 未赋值 ${vipStats.unassigned}`
    + ` (特效${vd.effUnassigned}`
    + `/奖励缺行${vd.awardMissing}`
    + `/Tips${vd.tipsUnassigned}`
    + `/特权窗${vd.privilegeViewUnassigned}`
    + `/色缺失${vd.colorMissing})`
    + ` 宿主缺失 ${vipStats.hostMissing.join(",") || "无"}`);
  for (const i of list.items.filter(
      (x) => x.runtimeData)) {
    console.log(`  DATA ${i.path} ${JSON.stringify(i.runtimeData)}`
      + ` visible=${i.visible} eff=${i.effectiveVisible}`
      + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
      + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
  }
}
console.log(`图集 ${sheetsNeeded.size} 张: ${[...sheetsNeeded.keys()].join(" ")}`);
for (const e of sheetErrors) console.log("  SHEET FAIL", e);
const missing = list.items.filter((i) => i.image?.missing);
for (const i of missing) console.log(`  MISSING ${i.path} source=${i.image.source}`);
const unknown = list.items.filter((i) => !i.sizeKnown && i.renderable);
console.log(`sizeKnown=false 可渲染节点 ${unknown.length}:`,
  unknown.slice(0, 15).map((i) => i.path).join(" ") || "(无)");
process.exit(sheetErrors.length ? 1 : 0);
