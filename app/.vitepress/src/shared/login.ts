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

import { useLoginStore } from '@opendesign-plus/composables';
import { getUserAllInfo } from '@/api/api-user';
import { useUserInfoStore } from '@/stores/user';
import type { UserInfoT } from '@/shared/@types/type-user';
import Cookies from 'js-cookie';
import { inBrowser } from 'vitepress';

const LOGIN_URL = import.meta.env.VITE_LOGIN_URL;
const DOMAIN = import.meta.env.VITE_COOKIE_DOMAIN;
// 登录状态
// -1: 登录失败；0：未登录；1：登录中；2：登录成功
export enum LOGIN_STATUS {
  FAILED = -1,
  NOT = 0,
  DOING = 1,
  DONE = 2,
}

export type LoginStatusT = typeof LOGIN_STATUS.FAILED | LOGIN_STATUS.NOT | LOGIN_STATUS.DOING | LOGIN_STATUS.DONE;

// 登录存储字段
export const LOGIN_KEYS = {
  CSRF_TOKEN: '_U_T_',
  Y_G: '_Y_G_'
};

// 修改pinia登录状态
const setStatus = (status: LoginStatusT) => {
  const loginStore = useLoginStore();
  loginStore.setLoginStatus(status);
};

// 获取用户认证凭据
export function getUserAuth() {
  return {
    csrfToken: Cookies.get(LOGIN_KEYS.CSRF_TOKEN),
  };
}

// 清除用户认证凭据
export function clearUserAuth() {
  // 清除内存中用户信息
  const userInfoStore = useUserInfoStore();
  userInfoStore.$reset();
  // 清除cookie
  Cookies.remove(LOGIN_KEYS.CSRF_TOKEN, { path: '/', domain: DOMAIN });
  Cookies.remove(LOGIN_KEYS.Y_G, { path: '/', domain: DOMAIN });
}

// 登录之后的回调
const afterLogined = (userInfo: UserInfoT) => {
  const { username } = userInfo;
  if (!username) {
    setStatus(LOGIN_STATUS.FAILED);
    clearUserAuth();
  }
  const userInfoStore = useUserInfoStore();
  userInfoStore.$patch(userInfo);
  setStatus(LOGIN_STATUS.DONE);
  console.log('userLoginStore set DONE');
};

// 退出
export async function doLogout() {
  location.href = `${import.meta.env.VITE_LOGIN_URL}/logout?redirect_uri=${encodeURIComponent(location.href)}`;
}

// 缓存本次登录态检测任务：多处并发调用只发起一次请求，且调用方可以 await 到检测落定后的结果
let requestUserInfoTask: Promise<void> | null = null;

// 获取用户信息
export function requestUserInfo() {
  if (!requestUserInfoTask) {
    requestUserInfoTask = doRequestUserInfo();
  }
  return requestUserInfoTask;
}

async function doRequestUserInfo() {
  const { csrfToken } = getUserAuth();
  if (csrfToken) {
    try {
      setStatus(LOGIN_STATUS.DOING);
      const res = await getUserAllInfo();
      if (res && res.data) {
        afterLogined(res.data);
      } else {
        doLogout();
        setStatus(LOGIN_STATUS.FAILED);
      }
    } catch {
      doLogout();
      setStatus(LOGIN_STATUS.FAILED);
    }
  } else {
    setStatus(LOGIN_STATUS.NOT);
  }
}

// authing认证登录
export async function doLogin() {
  if (!inBrowser) {
    return;
  }
  try {
    const { lang } = getLanguage();
    window.location.href = `${LOGIN_URL}/login?redirect_uri=${encodeURIComponent(location.href)}&lang=${lang}`;
  } catch {
    setStatus(LOGIN_STATUS.FAILED);
  }
}
export function getLanguage() {
  if (location.pathname.includes('/zh/')) {
    return {
      lang: 'zh',
      language: 'zh-CN',
    };
  }
  return {
    lang: 'en',
    language: 'en-US',
  };
}
