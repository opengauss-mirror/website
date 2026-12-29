/*
 * Copyright (c) 2026 Huawei Technologies Co., Ltd.
 * website is licensed under Mulan PSL v2.
 * You can use this software according to the terms and conditions of the Mulan PSL v2.
 * You may obtain a copy of Mulan PSL v2 at:
 *          http://license.coscl.org.cn/MulanPSL2
 * THIS SOFTWARE IS PROVIDED ON AN "AS IS" BASIS, WITHOUT WARRANTIES OF ANY KIND,
 * EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO NON-INFRINGEMENT,
 * MERCHANTABILITY OR FIT FOR A PARTICULAR PURPOSE.
 * See the Mulan PSL v2 for more details.
 */

// 标记「JS 可用」：SSG 产物预渲染的是桌面端分支（构建期拿不到真实视口），组件里那些
// 「窄屏先藏掉桌面 header、hydration 后换成移动端」的首帧防闪门控只在 html.js 下生效；
// 禁用 JS 的访客不进门控，退回直接显示预渲染的桌面 header，导航不被隐藏。
document.documentElement.classList.add('js');

function getCookie(key) {
  const name = `${encodeURIComponent(key)}=`;
  const decodedCookies = decodeURIComponent(document.cookie);
  const cookies = decodedCookies.split('; ');
  for (let cookie of cookies) {
    if (cookie.startsWith(name)) {
      return cookie.substring(name.length);
    }
  }

  return null;
}

const e = getCookie('openGauss-theme-appearance') || 'auto';
const a = window.matchMedia('(prefers-color-scheme: dark)').matches;
if (!e || e === 'auto' ? a : e === 'dark') {
  document.documentElement.setAttribute('data-o-theme', 'g.dark');
  document.documentElement.classList.remove('light');
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.setAttribute('data-o-theme', 'g.light');
  document.documentElement.classList.remove('dark');
  document.documentElement.classList.add('light');
}
