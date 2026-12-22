'use strict';
const fs = require('fs');
const path = require('path');

function loadConfig() {
  const file = path.join(__dirname, '..', 'config', 'default.json');
  const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
  // 环境变量只允许覆盖地址（本地联调），不接受任何凭据类配置。
  if (process.env.HBCQ_BASE_URL) cfg.baseUrl = process.env.HBCQ_BASE_URL;
  if (process.env.HBCQ_UPDATE_FEED_URL) cfg.updateFeedUrl = process.env.HBCQ_UPDATE_FEED_URL;
  const u = new URL(cfg.baseUrl);
  if (!['http:', 'https:'].includes(u.protocol)) throw new Error('baseUrl must be http(s)');
  if (!cfg.allowedHosts.includes(u.hostname)) cfg.allowedHosts.push(u.hostname);
  return cfg;
}
module.exports = { loadConfig };
