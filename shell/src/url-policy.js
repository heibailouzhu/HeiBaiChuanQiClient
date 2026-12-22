'use strict';
// 导航策略：官网域名 + linux.do OAuth 在壳内打开；其余 http(s) 外链交系统浏览器；
// file:/javascript:/data: 等一律拦截（本地错误页走 loadFile，不经此策略）。
function classifyUrl(raw, cfg) {
  let u;
  try { u = new URL(raw); } catch { return 'block'; }
  if (u.protocol === 'about:') return 'allow';
  if (!['http:', 'https:'].includes(u.protocol)) return 'block';
  if (cfg.allowedHosts.includes(u.hostname)) return 'allow';
  if ((cfg.oauthHosts || []).includes(u.hostname) && u.protocol === 'https:') return 'allow';
  return 'external';
}
module.exports = { classifyUrl };
