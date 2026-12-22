'use strict';
// 自动更新占位：未配置 updateFeedUrl 时完全不启用。
// 正式启用前置条件：更新服务器（HTTPS 静态目录）+ Mac 公证/Win 签名，
// 否则 electron-updater 在 Mac 上无法校验、Win 上会反复触发 SmartScreen。
const { log } = require('./logger');

function initUpdater(cfg) {
  if (!cfg.updateFeedUrl) {
    log('auto-update disabled (no updateFeedUrl configured)');
    return { enabled: false };
  }
  let autoUpdater;
  try {
    ({ autoUpdater } = require('electron-updater'));
  } catch (e) {
    log('electron-updater unavailable:', e.message);
    return { enabled: false };
  }
  autoUpdater.setFeedURL({ provider: 'generic', url: cfg.updateFeedUrl });
  autoUpdater.autoDownload = false; // 先提示玩家，不静默下载
  autoUpdater.on('error', err => log('update error:', err.message));
  autoUpdater.on('update-available', info => log('update available:', info.version));
  autoUpdater.checkForUpdates().catch(err => log('update check failed:', err.message));
  return { enabled: true };
}
module.exports = { initUpdater };
