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

import headerContent from '#content/header';
import { createSvgIcon } from '@opendesign-plus/components';
import type { HeaderNavItemT, HeaderNavTopItemT, HeaderUserOptionT } from '#content/header';

const MAIN_DOMAIN = import.meta.env.VITE_MAIN_DOMAIN_URL as string;

/**
 * yaml 树 → 组件库 nav 数据：
 * - with_picture → withPicture（库接口字段）
 * - icon 的 ?raw 字符串 → createSvgIcon 组件（模块作用域一次性转换，非 computed）
 * - children / shortcut 递归处理
 */
function foldNav<T extends HeaderNavTopItemT | HeaderNavItemT>(items: T[]): any[] {
  return items.map((item) => {
    const { with_picture: withPicture, icon, children, shortcut, ...rest } = item as HeaderNavTopItemT;
    return {
      ...rest,
      ...(withPicture !== undefined ? { withPicture } : {}),
      ...(icon ? { icon: createSvgIcon(icon) } : {}),
      ...(children ? { children: foldNav(children as HeaderNavTopItemT[]) } : {}),
      ...(shortcut ? { shortcut: foldNav(shortcut as HeaderNavTopItemT[]) } : {}),
    };
  });
}

/** 用户菜单 url 占位符替换（同 download bridge 的 {ATOMGIT} 约定） */
function foldUserOptions(items: HeaderUserOptionT[]): HeaderUserOptionT[] {
  return items.map((item) => ({ ...item, url: item.url.replace('{MAIN_DOMAIN}', MAIN_DOMAIN) }));
}

const { zh, en } = headerContent;

export default {
  nav: {
    zh: foldNav(zh.nav),
    en: foldNav(en.nav),
  },
  // source_code / lang_options 为双语共享全局配置，仅在 zh.yaml 维护一份
  sourceCode: zh.source_code.map((item) => ({ ...item, icon: createSvgIcon(item.icon) })),
  langOptions: zh.lang_options,
  userOptions: {
    zh: foldUserOptions(zh.user_options),
    en: foldUserOptions(en.user_options),
  },
};
