'use strict';
// 安卓启动页：地址与 config/default.json 保持一致（占位域名，改址两处同步）。
// 不在此保存账号/token；登录态由官网页面自身的 cookie 维持。
var BASE_URL = 'http://chuanqi.heibailou.com';
var START_PATH = '/client';
document.getElementById('enter').addEventListener('click', function () {
  document.getElementById('hint').textContent = '正在连接服务器…';
  window.location.href = BASE_URL + START_PATH;
});
