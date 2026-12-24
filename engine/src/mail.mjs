// 邮件消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.MailMgr (sys50, 注册 5 条: 1 列表/2 新邮件/
//   3 删除回包/4 领取附件回包/6 批量删除回包; 5 无注册 handler,
//   只有发送 send_50_5 一键领取), app.MailData/MailDataVo,
//   app.MailView/MailListView/MailContent/MailItemView。
// 真实字节: 零区 fixture 含 50/1 一条 (进图洪峰服务端主动下发,
//   flag=0 count=1 一封带 1 附件), 本层回放恰好读完; 其余消息
//   合成包验证, 真实字节待楼主批准零区实测核对。
// 安全: 旧邮件代码无第三方上报/跳转 (只有皮肤图标名), 本层
//   只发游戏包, 无需剔除项。
//
// 字段 (post_50_1/2 条目同构): id:f64, resource:u32, title:string,
//   content:string, time:u32 (秒), status:i8 (0未读/1已读/
//   2已领附件), itemCount:i8, items[{type:i8, item:userItem}]。
//   附件 type=0 走 StdItems 物品表, 非 0 走 NumericalIcon 数值
//   图标表 (MailContent), 两者 item 都是完整 userItem。
//   resource 旧客户端只存不用, 语义未核, 原样透出。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 50/1 flag:i8 只有 ==0 才清 dicMail, 非 0 为追加合并;
//   count:i8 (readByte 有符号, >127 封会变负数不读, 复刻)。
// - MailData 计数器 noRead/canGet 只在 addDic 时 ++, deleteDic
//   清表不清计数器, 同 id 覆盖也重复 ++; 底部数字实际走
//   getNoReadNum/getCanGetNum 现算, 计数器只供红点增减参考。
//   本层两者都保留: noRead/canGet 复刻计数器, get*Num() 现算。
// - 50/3 与 50/6 都是 deletedIds 回包, 但 count 宽度不同:
//   50/3 readUnsignedShort, 50/6 readByte (发送 send_50_6 也是
//   writeByte 长度); 50/4 attachIds count 也是 u16。
// - attachIds setter 顺手把 deleteIds 清空 (复制粘贴怪癖);
//   空 attachIds 不更新 getAttachIds; canGet 按回包 id 个数
//   逐个 -- (不查邮件是否存在)。
// - 领取回包里未读邮件: 旧 MailView.onGetAttach 逐封补发
//   send_50_1(1,id) 标已读再置 status=2 (仅面板开着时监听);
//   本层透出 markReadIds, 会话层自动补发 (同活动 25/8 先例,
//   面板未开也会发, 行为差异如实标注)。
// - 删除回包旧 MailView.onDeleteCom 才真正删 dicMail (面板
//   未开时只存 deleteIds 不删); 本层直接折叠删除, 未读被删
//   时 noRead--, canGet 不减 (同旧)。
// - 列表 >120 封时旧 MailView.onRefreshMail 从最旧端挑
//   status!=0 且无附件的发 send_50_6 批量删到 120 (挑不到
//   也发空包); 本层 overflowCleanupIds() 复刻挑选, 会话层
//   空列表不发包 (差异标注)。
// - filterMail (7 天过期且已读无附件过滤) 旧代码无调用方,
//   只作纯函数透出。
import { decodeUserItem } from "./bag.mjs";

export const MAIL_STATUS = { Unread: 0, Read: 1, Claimed: 2 };
export const MAIL_CAPACITY = 150;      // 旧底部计数 x/150
export const MAIL_CLEANUP_LIMIT = 120; // 旧 >120 自动清理阈值
export const MAIL_EXPIRE_SEC = 604800; // filterMail 7 天

// MailDataVo 条目 (50/1 列表与 50/2 单封同构)
export function decodeMailEntry(r) {
  const mail = {
    id: r.f64(),
    resource: r.u32(),
    title: r.string(),
    content: r.string(),
    time: r.u32(),
    status: r.i8(),
    items: [],
  };
  const itemCount = r.i8();
  for (let i = 0; i < itemCount; i++)
    mail.items.push({ type: r.i8(), item: decodeUserItem(r) });
  return mail;
}

// 旧 MailItemView 状态文案: 未读/已读/未领/已领
export function mailStateLabel(mail) {
  const hasItems = mail.items.length > 0;
  const pending = (mail.status === 0 && !hasItems)
    || (mail.status < 2 && hasItems);
  return (pending ? "未" : "已") + (hasItems ? "领" : "读");
}
export const mailCanClaim = (mail) =>
  mail.status < 2 && mail.items.length > 0;
// 旧 getCompleteNum 单封判定 (删除已完成的对象)
export const mailIsComplete = (mail) =>
  (mail.status > 0 && mail.items.length === 0)
  || (mail.status >= 2 && mail.items.length > 0);
// 旧 filterMail: 1 保留 / 0 过滤 (无调用方, 纯函数透出)
export function filterMail(mail, nowSec) {
  return nowSec - mail.time >= MAIL_EXPIRE_SEC
    && mail.status !== 0 && mail.items.length === 0 ? 0 : 1;
}
// 旧 mysort: time 降序 (等值返回 0 保持原序)
export const sortMailsNewestFirst = (list) =>
  [...list].sort((a, b) => b.time - a.time);

// 邮件状态: dicMail + 新邮件/删除/领取回包 id 暂存 + 旧计数器。
export class MailStore {
  constructor() {
    this.mails = new Map(); // id -> MailDataVo (旧 dicMail)
    this.newMail = null;    // 旧 addMail setter 暂存
    this.deleteIds = [];    // 旧 deleteIds
    this.getAttachIds = []; // 旧 getAttachIds
    this.noRead = 0;        // 旧计数器 (清表不重置, 见文件头)
    this.canGet = 0;        // 旧计数器
    this.loaded = false;    // 收到过 50/1 或 50/2
  }
  get size() { return this.mails.size; }
  get(id) { return this.mails.get(id) ?? null; }
  sorted() { return sortMailsNewestFirst([...this.mails.values()]); }
  // 旧 addDic: 存表 + 计数器 ++ (覆盖同 id 也 ++)
  addDic(mail) {
    this.mails.set(mail.id, mail);
    if (mail.status === 0) this.noRead++;
    if (mailCanClaim(mail)) this.canGet++;
  }
  // 旧 deleteDic: 只清表, 计数器不动
  deleteDic() { this.mails.clear(); }
  // 现算计数 (旧 getNoReadNum/getCanGetNum/getComNum/
  // getCompleteNum, 底部数字走这组)
  getNoReadNum() {
    let n = 0;
    for (const m of this.mails.values()) if (m.status === 0) n++;
    return n;
  }
  getCanGetNum() {
    let n = 0;
    for (const m of this.mails.values()) if (mailCanClaim(m)) n++;
    return n;
  }
  getComNum() { // 无附件封数 (旧 txt_no_com)
    let n = 0;
    for (const m of this.mails.values())
      if (m.items.length === 0) n++;
    return n;
  }
  getCompleteNum() {
    let n = 0;
    for (const m of this.mails.values())
      if (mailIsComplete(m)) n++;
    return n;
  }
  isHaveRed() { return this.getNoReadNum() > 0 ? 1 : 0; }
  isHaveRed2(id) {
    const m = this.get(id);
    return m && m.status === 0 ? 1 : 0;
  }
  // 本地标已读 (旧 onSelected: status 0->1, noRead--);
  // 返回是否真的从未读变已读 (会话层据此决定发不发包)。
  markReadLocal(id) {
    const m = this.get(id);
    if (!m || m.status !== 0) return false;
    m.status = 1;
    if (this.noRead > 0) this.noRead--;
    return true;
  }
  // 旧 onRefreshMail >120 清理挑选: 从最旧端挑已读/已领且
  // 无附件的, 直到剩余 <=120。
  overflowCleanupIds(limit = MAIL_CLEANUP_LIMIT) {
    const list = this.sorted();
    if (list.length <= limit) return [];
    const ids = [];
    for (let i = list.length - 1;
         i >= 0 && list.length - ids.length > limit; i--) {
      if (list[i].status !== 0 && list[i].items.length === 0)
        ids.push(list[i].id);
    }
    return ids;
  }
  clear() {
    this.mails.clear();
    this.newMail = null;
    this.deleteIds = [];
    this.getAttachIds = [];
    this.noRead = 0;
    this.canGet = 0;
    this.loaded = false;
  }
  // 删除回包折叠 (50/3 与 50/6 共用, 旧 onDeleteCom 语义)
  _applyDeleted(ids, source) {
    this.deleteIds = ids.length > 0 ? ids : [];
    const removedIds = [];
    for (const id of ids) {
      if (!(id > 0)) continue;
      const m = this.mails.get(id);
      if (!m) continue;
      if (m.status === 0 && this.noRead > 0) this.noRead--;
      this.mails.delete(id);
      removedIds.push(id);
    }
    return { type: "mail-deleted", source, ids, removedIds };
  }
  // 派发 sys50; 未知 msg (含无 handler 的 5) 返回 null。
  apply(sys, msg, r) {
    if (sys !== 50) return null;
    switch (msg) {
      case 1: { // 列表: flag:i8, count:i8, 条目[count]
        const flag = r.i8(), count = r.i8(), mails = [];
        if (flag === 0) this.deleteDic();
        for (let i = 0; i < count; i++) {
          const mail = decodeMailEntry(r);
          mails.push(mail);
          this.addDic(mail);
        }
        this.loaded = true;
        return { type: "mail-list", flag, count, mails,
                 cleared: flag === 0, total: this.size };
      }
      case 2: { // 新邮件推送: 单条
        const mail = decodeMailEntry(r);
        this.newMail = mail;
        this.addDic(mail);
        this.loaded = true;
        return { type: "mail-new", mail, total: this.size };
      }
      case 3: { // 删除回包: count:u16, id:f64[count]
        const count = r.u16(), ids = [];
        for (let i = 0; i < count; i++) ids.push(r.f64());
        return this._applyDeleted(ids, 3);
      }
      case 6: { // 批量删除回包: count:i8, id:f64[count]
        const count = r.i8(), ids = [];
        for (let i = 0; i < count; i++) ids.push(r.f64());
        return this._applyDeleted(ids, 6);
      }
      case 4: { // 领取附件回包: count:u16, id:f64[count]
        const count = r.u16(), ids = [];
        for (let i = 0; i < count; i++) ids.push(r.f64());
        this.deleteIds = []; // 旧 attachIds setter 怪癖
        const claimedIds = [], markReadIds = [];
        if (ids.length > 0) {
          this.getAttachIds = ids;
          for (let i = 0; i < ids.length; i++)
            if (this.canGet > 0) this.canGet--;
          for (const id of ids) {
            const m = this.mails.get(id);
            if (!m) continue;
            if (m.status === 0) {
              markReadIds.push(id);
              if (this.noRead > 0) this.noRead--;
            }
            m.status = 2;
            claimedIds.push(id);
          }
        }
        return { type: "mail-attach-claimed", ids,
                 claimedIds, markReadIds };
      }
      default: return null;
    }
  }
}
