'use strict';
// 预加载只暴露只读壳信息；游戏页面是远程内容，不给它任何 Node/文件能力。
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('hbcqShell', Object.freeze({
  platform: process.platform,
  shellVersion: process.env.npm_package_version || '0.1.0',
}));
