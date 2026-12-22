'use strict';
const path = require('path');
const { app, BrowserWindow, Menu, session, shell, globalShortcut } = require('electron');
const { loadConfig } = require('./config');
const { classifyUrl } = require('./url-policy');
const { log, redactUrl } = require('./logger');
const { initUpdater } = require('./updater');

const cfg = loadConfig();
let win = null;

function startUrl() {
  return new URL(cfg.startPath || '/', cfg.baseUrl).toString();
}

function createWindow() {
  const ses = session.fromPartition(cfg.partition || 'persist:heibaichuanqi');
  // 远程游戏页默认拒绝摄像头/麦克风/定位等权限请求。
  ses.setPermissionRequestHandler((_wc, _permission, cb) => cb(false));

  win = new BrowserWindow({
    width: cfg.window.width,
    height: cfg.window.height,
    minWidth: cfg.window.minWidth,
    minHeight: cfg.window.minHeight,
    autoHideMenuBar: true,
    backgroundColor: '#0c0d0f',
    webPreferences: {
      partition: cfg.partition || 'persist:heibaichuanqi', // 独立缓存分区，与系统浏览器隔离
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  const wc = win.webContents;
  wc.on('will-navigate', (event, url) => {
    const action = classifyUrl(url, cfg);
    if (action === 'allow') return;
    event.preventDefault();
    if (action === 'external') shell.openExternal(url);
    else log('blocked navigation:', redactUrl(url));
  });
  wc.setWindowOpenHandler(({ url }) => {
    const action = classifyUrl(url, cfg);
    if (action === 'external') shell.openExternal(url);
    if (action !== 'allow') return { action: 'deny' };
    return { action: 'allow' };
  });
  wc.on('did-fail-load', (_e, code, desc, url) => {
    log('load failed', code, desc, redactUrl(url));
    win.loadFile(path.join(__dirname, '..', 'www', 'offline.html'));
  });
  // 快捷键：F11 全屏 / F5 刷新 / Ctrl+Shift+Delete 清缓存后刷新（资源版本卡住时用）
  wc.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.setFullScreen(!win.isFullScreen()); event.preventDefault(); }
    if (input.key === 'F5') { wc.reload(); event.preventDefault(); }
    if (input.control && input.shift && input.key === 'Delete') {
      ses.clearCache().then(() => wc.reload());
      event.preventDefault();
    }
  });

  log('loading', redactUrl(startUrl()));
  win.loadURL(startUrl());
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  createWindow();
  initUpdater(cfg);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('will-quit', () => globalShortcut.unregisterAll());
