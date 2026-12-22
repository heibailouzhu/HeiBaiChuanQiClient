'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { classifyUrl } = require('../src/url-policy');
const { redactUrl } = require('../src/logger');
const { loadConfig } = require('../src/config');

const cfg = loadConfig();

test('官网与 linux.do 在壳内打开', () => {
  assert.equal(classifyUrl('http://chuanqi.heibailou.com/login', cfg), 'allow');
  assert.equal(classifyUrl('https://linux.do/oauth2/authorize?x=1', cfg), 'allow');
});
test('外链交系统浏览器，危险协议拦截', () => {
  assert.equal(classifyUrl('https://example.com/', cfg), 'external');
  assert.equal(classifyUrl('http://linux.do/', cfg), 'external'); // OAuth 只许 https
  assert.equal(classifyUrl('file:///etc/passwd', cfg), 'block');
  assert.equal(classifyUrl('javascript:alert(1)', cfg), 'block');
});
test('日志脱敏 token/account', () => {
  const out = redactUrl('http://x/play?account=someone&token=SECRETVALUE&server=2');
  assert.ok(!out.includes('SECRETVALUE') && !out.includes('someone'));
  assert.ok(out.includes('server=2'));
});
test('默认配置不含凭据且地址合法', () => {
  assert.match(cfg.baseUrl, /^https?:\/\//);
  assert.ok(!('token' in cfg) && !('account' in cfg));
});
