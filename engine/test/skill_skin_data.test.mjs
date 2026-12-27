// 技能面板 1:1 数据赋值测试: 合成
// SkillConf/SkillsLevelConf/皮肤镜像真实
// 结构 (SkillSkin/RoleSkilltemSkin 的 id
// 与 visible 默认与真实皮肤一致), 真实
// 资源核对走 tools/check_skin_view.mjs
// skill=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  skillSkinData, skillListItemsFor,
  applySkillSkinData, skillSkinSignature,
  skillItemView,
} from "../src/skill_skin_data.mjs";

// 真实表形: SkillConf[id]{vocation,
// skillClass,skillType,isDelete,isRedDot,
// isShowNeed}, SkillsLevelConf[id][level]
// {level,skillName,upgradeConds}。
const conf = (id, name, extra = {}) => ({
  id, name, vocation: 1, skillClass: 1,
  skillType: 1, isRedDot: 1, ...extra });
const lvRow = (level, skillName, conds) => ({
  level, skillName,
  ...(conds ? { upgradeConds: conds } : {}) });
const tables = new ConfigTables({
  SkillConf: {
    2: conf(2, "攻杀剑术", { skillType: 0 }),
    3: conf(3, "刺杀剑术"),
    6: conf(6, "烈火剑法"),
    8: conf(8, "逐日剑法"),
    10: conf(10, "抗拒火环", { vocation: 2,
      skillType: 2 }),
    55: conf(55, "回城", { vocation: 0,
      skillClass: 3, skillType: 3 }),
    81: conf(81, "怒之半月", { skillType: 0,
      isShowNeed: { ngLevel: 5 } }),
    89: conf(89, "雷霆一击",
      { isShowNeed: { ngLevel: 15 } }),
    99: conf(99, "已删技能", { isDelete: true }),
  },
  SkillsLevelConf: {
    2: { 1: lvRow(1, "skillicon_zs2",
        [{ cond: 1, value: 12 }]),
      2: lvRow(2, "skillicon_zs2",
        [{ cond: 1, value: 15 }]),
      3: lvRow(3, "skillicon_zs2",
        [{ cond: 1, value: 18 },
         { cond: 3, value: 261, count: 20 }]) },
    3: { 1: lvRow(1, "skillicon_zs3",
        [{ cond: 1, value: 7 }]),
      2: lvRow(2, "skillicon_zs3",
        [{ cond: 1, value: 40 }]),
      3: lvRow(3, "skillicon_zs3",
        [{ cond: 1, value: 55 }]) },
    6: { 1: lvRow(1, "skillicon_zs6",
        [{ cond: 1, value: 35 }]),
      2: lvRow(2, "skillicon_zs6",
        [{ cond: 2, value: 5000 }]) },
    8: { 1: lvRow(1, "skillicon_zs8",
        [{ cond: 1, value: 47 }]) },
    55: { 1: lvRow(1, "skillicon_ty1",
      [{ cond: 1, value: 1 }]) },
    81: { 1: lvRow(1, "skillicon_zs9",
      [{ cond: 6, value: 5 }]) },
    89: { 1: lvRow(1, "skillicon_zs10",
      [{ cond: 6, value: 15 }]) },
  },
  StdItems: {
    261: { id: 261, name: "技能书页", icon: 1 } },
});
const openByNg = (meridians) => (cond) =>
  !cond ? true
    : cond.ngLevel == null ? true
    : meridians == null ? null
    : meridians >= cond.ngLevel;
const base = {
  tables, job: 1, level: 50, circle: 5,
  meridians: 10, bindCoin: 1000,
  itemCountFor: () => 0,
  learned: [{ skillId: 2, level: 2 },
    { skillId: 3, level: 3 },
    { skillId: 6, level: 1 }],
  skillKeyFor: (id) => (id === 3 ? 6 : -1),
  checkOpen: openByNg(10),
};

test("技能数据: 职业/开放过滤/行字段/红点", () => {
  const data = skillSkinData(base);
  assert.equal(data.loaded, true);
  assert.equal(data.title, "技能");
  // 战士 class1: 2/3/6/8/81 (89 经脉15未开,
  // 10 法师/55 通用页/99 已删不出)
  assert.deepEqual(data.items.map((i) => i.skillId),
    [2, 3, 6, 8, 81]);
  const [s2, s3, s6, s8, s81] = data.items;
  // 2级下一行 cond1 等级15<=50 满足但
  // cond3 书页 0<20: 只灭红点, isUpgrade 真
  assert.equal(s2.level, 2);
  assert.equal(s2.icon, "skillicon_zs2");
  assert.equal(s2.isUpgrade, true);
  assert.equal(s2.isRedDot, false);
  assert.equal(s2.errorType, 3);
  assert.equal(s2.dragName, "skillIcon_00");
  // 3级满级 (无4级行): 不升级不红点
  assert.equal(s3.isMax, true);
  assert.equal(s3.isUpgrade, false);
  assert.equal(s3.state, 6);
  // 6级1下一行 cond2 绑金5000>1000 只灭红点
  assert.equal(s6.isUpgrade, true);
  assert.equal(s6.isRedDot, false);
  assert.equal(s6.errorType, 2);
  // 8未学 level0: icon 取1级行, cond1 47<=50
  // 全满足红点亮
  assert.equal(s8.level, 0);
  assert.equal(s8.icon, "skillicon_zs8");
  assert.equal(s8.isRedDot, true);
  // 81未学下一行 cond6 经脉5<=10 红点亮
  assert.equal(s81.isRedDot, true);
  assert.equal(data.redCount, 2);
  assert.equal(data.missingConf, 0);
});

test("技能数据: 通用页/等级不足同灭/未知透出", () => {
  const common = skillSkinData({ ...base, type: 1 });
  assert.equal(common.title, "通用");
  assert.deepEqual(
    common.items.map((i) => i.skillId), [55]);
  // 等级10: 8的 cond1 47 不足 isUpgrade 同灭
  const low = skillSkinData({ ...base, level: 10 });
  const s8 = low.items.find((i) => i.skillId === 8);
  assert.equal(s8.isUpgrade, false);
  assert.equal(s8.isRedDot, false);
  assert.equal(s8.errorType, 1);
  // 属性未喂: cond 判定未知透出 null 计数
  const unknown = skillSkinData({
    ...base, level: null, bindCoin: null,
    itemCountFor: () => null });
  assert.ok(unknown.condUnknown > 0);
  assert.equal(unknown.items[0].isUpgrade, null);
  assert.equal(unknown.items[0].isRedDot, null);
  // 开放判定未知: isShowNeed 行排除计数
  const openUnknown = skillSkinData({
    ...base, checkOpen: openByNg(null) });
  assert.deepEqual(
    openUnknown.items.map((i) => i.skillId),
    [2, 3, 6, 8]);
  assert.equal(openUnknown.openUnknown, 2);
  // 职业/已学未喂整表不喂
  assert.equal(skillSkinData({ tables }).loaded,
    false);
  assert.equal(skillSkinData({
    tables, job: 1 }).loaded, false);
});

test("技能行视图: 已学/未学/满级/被动/手机", () => {
  const data = skillSkinData(base);
  const byId = (id) =>
    data.items.find((i) => i.skillId === id);
  // 2 skillType0 被动: desc 显, 无快捷设置
  const v2 = skillItemView(byId(2));
  assert.equal(v2.descVisible, true);
  assert.equal(v2.keyBtnVisible, false);
  assert.equal(v2.levelText, "Lv 2");
  assert.equal(v2.gray, false);
  assert.equal(v2.drag, false);
  // 3 满级: txt_level 隐 txt_max 显 升级钮隐
  // 键位 state6=Q 可拖拽
  const v3 = skillItemView(byId(3));
  assert.equal(v3.levelVisible, false);
  assert.equal(v3.maxVisible, true);
  assert.equal(v3.upgradeVisible, false);
  assert.equal(v3.keyLabText, "Q");
  assert.equal(v3.keyBtnVisible, true);
  assert.equal(v3.drag, true);
  // 8 未学: 未学习+灰+icon_group隐+快捷隐
  const v8 = skillItemView(byId(8));
  assert.equal(v8.levelText, "未学习");
  assert.equal(v8.levelVisible, true);
  assert.equal(v8.gray, true);
  assert.equal(v8.iconGroupVisible, false);
  assert.equal(v8.keyBtnVisible, false);
  assert.equal(v8.keyLabText, null);
  // 手机版: keyLab/快捷隐 phoneTipsGrp 显
  const vp = skillItemView(byId(3), true);
  assert.equal(vp.keyLabVisible, false);
  assert.equal(vp.keyBtnVisible, false);
  assert.equal(vp.phoneTipsVisible, true);
  assert.equal(vp.drag, false);
  assert.notEqual(skillSkinSignature(data),
    skillSkinSignature(skillSkinData({
      ...base, level: 10 })));
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="SkillSkin" width="391" height="453"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <e:Group id="container" width="383" height="448">
  <e:Scroller name="scroller" x="3" y="7"
    width="378" height="439"/>
  <e:List name="list" x="9" y="6" width="78"
    itemRendererSkinName="RoleSkilltemSkin">
   <e:layout><e:VerticalLayout gap="0"/></e:layout>
  </e:List>
  <e:VSlider name="verticalSlider" x="359" y="2"
    width="20" height="415" visible="false"/>
 </e:Group>
 <e:Label id="txt_get" text="" x="273" y="398"
   size="16" visible="false"/>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0"
  encoding="utf-8"?>
<e:Skin class="RoleSkilltemSkin" width="388"
  height="80" xmlns:e="http://ns.egret.com/eui">
 <e:Image source="bg_jineng_2" width="284.5"
   height="66.5" right="16" verticalCenter="3.5"/>
 <e:Image id="bg" x="5.5" y="5.5"
   source="bg_jineng_1"/>
 <e:Image id="icon" x="11.5" y="11"
   source="skillicon_ds1" width="60" height="60"/>
 <e:Label id="txt_name" text="治愈术" x="98" y="16"
   size="20" width="100"/>
 <e:Label id="txt_level" text="1级" x="194" y="17"
   size="20" width="80"/>
 <e:Label id="txt_max" text="已满级" x="203" y="17"
   size="20" visible="false"/>
 <e:Label id="txt_desc" text="被动技能" x="98"
   y="50" size="18" visible="false"/>
 <e:Label id="btn_key" text="快捷设置" x="98"
   y="50" size="18"/>
 <e:Group id="icon_group" width="60" height="60"
   x="11.5" y="11"/>
 <e:Rect id="rect" width="129" height="69" x="81"
   y="6" alpha="0" visible="false"/>
 <e:Label id="keyLab" text="" y="11" size="16"
   right="316"/>
 <e:Group id="phoneTipsGrp" width="388"
   height="80"/>
 <e:Button id="btn_upgrade" label="升  级" x="279"
   verticalCenter="0" skinName="Btn0Skin"
   icon="btn_jineng_1"/>
 <e:Image id="redDot" source="common_hongdian"
   x="352" y="20" visible="false"/>
</e:Skin>`;
const build = (data) => buildDrawList(
  parseExmlSkin(SKIN), {
    skinFor: (name) => name === "RoleSkilltemSkin"
      ? parseExmlSkin(ITEM_SKIN) : null,
    listItemsFor: skillListItemsFor(data),
  });

test("技能赋值: 清单行/红点/满级/未学", () => {
  const data = skillSkinData(base);
  const list = build(data);
  const stats = applySkillSkinData(list, data);
  assert.equal(stats.skillItems, 5);
  assert.equal(stats.redDots, 2);
  assert.deepEqual(stats.hostMissing, []);
  const names = list.items
    .filter((i) => i.id === "txt_name")
    .map((i) => i.runtimeData.text);
  assert.deepEqual(names,
    ["攻杀剑术", "刺杀剑术", "烈火剑法",
     "逐日剑法", "怒之半月"]);
  const levels = list.items
    .filter((i) => i.id === "txt_level")
    .map((i) => [i.runtimeData.text, i.visible]);
  assert.deepEqual(levels, [
    ["Lv 2", true], ["Lv 3", false],
    ["Lv 1", true], ["未学习", true],
    ["未学习", true]]);
  const reds = list.items
    .filter((i) => i.id === "redDot")
    .map((i) => i.visible);
  assert.deepEqual(reds,
    [false, false, false, true, true]);
  const keyLabs = list.items
    .filter((i) => i.id === "keyLab")
    .map((i) => i.runtimeData?.text);
  assert.deepEqual(keyLabs,
    ["", "Q", "", undefined, undefined]);
  const txtGet = list.items.find(
    (i) => i.id === "txt_get");
  assert.equal(txtGet.visible, false);
  assert.equal(txtGet.runtimeData.unassigned, true);
});

test("技能赋值: 未加载皮肤默认/通用页一行", () => {
  const empty = skillSkinData({ tables });
  const list = build(empty);
  const stats = applySkillSkinData(list, empty);
  assert.equal(stats.skillItems, 0);
  assert.equal(stats.loaded, false);
  const common = skillSkinData({ ...base, type: 1 });
  const list2 = build(common);
  const stats2 = applySkillSkinData(list2, common);
  assert.equal(stats2.skillItems, 1);
  const name = list2.items.find(
    (i) => i.id === "txt_name");
  assert.equal(name.runtimeData.text, "回城");
});
