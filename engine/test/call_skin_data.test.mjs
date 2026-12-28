// 召集确认面板 1:1 数据赋值测试:
// 合成 Scenes (仿真实行) + 0/74
// 形 obj + 皮肤镜像真实结构
// (CallSkin 的 id 与默认与真实
// 皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// call=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  callSkinData, callListItemsFor,
  applyCallSkinData, callSkinSignature,
  callReplace, callFlowText,
  CALL_EXPIRE_MS,
} from "../src/call_skin_data.mjs";

const tables = new ConfigTables({
  Scenes: {
    100: { sceneid: 100,
      scencename: "石墓一层" },
    101: { sceneid: 101,
      scencename: "石墓二层" },
  },
});
const teamObj = { type: 1, scenesId: 100,
  x: 25, y: 12, name: "队长甲",
  time: 3000000 };

test("召集队伍: 标题/desc/发包", () => {
  const d = callSkinData(
    { tables, obj: teamObj });
  assert.equal(d.isTeam, true);
  assert.equal(d.title, "召唤队友");
  assert.equal(d.descFlow,
    "队长甲使用|C:0xe50000&T:队伍召集令|"
    + "召唤你\n位置：|C:0xff7700&T:"
    + "石墓一层（25：12）|\n"
    + "该地图可能存在危险，是否前往？");
  assert.equal(d.descText,
    "队长甲使用队伍召集令召唤你\n"
    + "位置：石墓一层（25：12）\n"
    + "该地图可能存在危险，是否前往？");
  assert.deepEqual(d.okSend,
    { sys: 0, msg: 27, type: 1 });
  assert.equal(d.deleteType, 1);
  assert.equal(d.closedImmediately, false);
  assert.equal(d.unassigned, 0);
  assert.equal(CALL_EXPIRE_MS, 3000000);
});

test("召集行会: type2 与其它 type 全行会", () => {
  for (const type of [2, 0, 3, undefined]) {
    const d = callSkinData({ tables,
      obj: { ...teamObj, type } });
    assert.equal(d.isTeam, false);
    assert.equal(d.title, "行会召唤");
    assert.match(d.descFlow, /行会召集令/);
  }
  // 松比较: "1" 亦队伍
  const d = callSkinData({ tables,
    obj: { ...teamObj, type: "1" } });
  assert.equal(d.isTeam, true);
  assert.equal(d.title, "召唤队友");
});

test("召集无 obj: 立即关窗残留默认", () => {
  const d = callSkinData({ tables });
  assert.equal(d.closedImmediately, true);
  assert.equal(d.title, null);
  assert.equal(d.descFlow, null);
  assert.equal(d.descDefault, "是否消耗");
  assert.equal(d.okSend, null);
  assert.equal(d.unassigned, 1);
  // 重开无参: 上次标题/desc 残留
  const prev = callSkinData(
    { tables, obj: teamObj });
  const d2 = callSkinData({ tables,
    prevTitle: prev.title,
    prevDescFlow: prev.descFlow });
  assert.equal(d2.title, "召唤队友");
  assert.equal(d2.descText, prev.descText);
  assert.equal(d2.closedImmediately, true);
});

test("召集 Scenes 缺行: 删后抛错不赋值", () => {
  const d = callSkinData({ tables,
    obj: { ...teamObj, scenesId: 999 } });
  assert.equal(d.sceneMissing, 1);
  assert.equal(d.openThrew, true);
  assert.equal(d.title, null);
  assert.equal(d.descFlow, null);
  assert.equal(d.deleteType, 1);
  assert.equal(d.okSend, null);
  assert.equal(d.unassigned, 1);
});

test("召集 replace: $& 特殊展开照录", () => {
  assert.equal(callReplace("%s-%s", "a", 2),
    "a-2");
  // 名字含 $& -> 展开为 %s, 又被
  // 下一次 replace 填场景名, 后续
  // 参数整体错位末尾残留 %s
  const d = callSkinData({ tables,
    obj: { ...teamObj, name: "甲$&乙" } });
  assert.match(d.descFlow,
    /^甲石墓一层乙使用/);
  assert.match(d.descFlow, /25（12：%s）/);
  assert.equal(callFlowText(null), null);
  assert.equal(callSkinSignature(null),
    "none");
  assert.equal(callListItemsFor({})({}),
    null);
});

// 皮肤镜像: id/默认与真实
// CallSkin 一致 (dragDropUI 内
// txt_name 仿 ViewBgWin6Skin)
const SKIN = `<?xml version="1.0"?>
<e:Skin class="CallSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="426" height="300">
  <e:Group id="dragDropUI" width="426"
    height="300">
    <e:Label id="txt_name" size="24"/>
  </e:Group>
  <e:Label id="descLabel" text="是否消耗"
    y="55.5" size="22" height="171"/>
  <e:Button id="okButton" label="立即前往"
    x="71" y="239"/>
  <e:Button id="cancelButton" label="不   去"
    x="246" y="239"/>
</e:Skin>`;

test("召集赋值: 绘制清单标题/desc/按钮", () => {
  const list = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats = applyCallSkinData(list,
    callSkinData({ tables, obj: teamObj }));
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_name").label.text,
    "召唤队友");
  assert.match(byId("descLabel").label.text,
    /队长甲使用队伍召集令/);
  assert.deepEqual(
    byId("okButton").runtimeData.send,
    { sys: 0, msg: 27, type: 1 });
  assert.equal(
    byId("cancelButton").runtimeData.send,
    null);
  // 空态 descLabel 残留「是否消耗」
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats2 = applyCallSkinData(list2,
    callSkinData({ tables }));
  assert.equal(stats2.titleAssigned, false);
  assert.equal(stats2.unassigned, 1);
  assert.equal(list2.items.find(
    (i) => i.id === "descLabel").label.text,
    "是否消耗");
});
