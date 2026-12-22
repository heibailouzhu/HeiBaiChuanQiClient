'use strict';
// 日志脱敏：play 链接 query 里带 account/token，等同长期登录凭证，绝不落日志。
const SENSITIVE = /^(token|account|password|passwd|secret|code|session|cookie)$/i;

function redactUrl(raw) {
  try {
    const u = new URL(raw);
    for (const k of [...u.searchParams.keys()]) {
      if (SENSITIVE.test(k)) u.searchParams.set(k, '[redacted]');
    }
    return u.toString();
  } catch {
    return String(raw).replace(/([?&](?:token|account|password|secret|code)=)[^&]*/gi, '$1[redacted]');
  }
}
function log(...args) {
  console.log('[shell]', ...args.map(a => (typeof a === 'string' ? redactUrl(a) : a)));
}
module.exports = { redactUrl, log };
