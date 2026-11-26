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

declare module '#content/header' {
  /** 导航叶子条目（列内条目）或 shortcut 条目 */
  export interface HeaderNavItemT {
    label: string;
    description?: string;
    href?: string;
    /** 徽标文案：NEW / new / HOT */
    tag?: string;
    /** 外链内联图标（./images/icon-out-link.svg?raw） */
    icon?: string;
    /** PICTURE 快捷卡图片（./images/xxx.png，不带 ?raw） */
    picture?: string;
    /** PICTURE 快捷卡备注（如 时间：2025-12-26 | 北京） */
    remark?: string;
    /** 快捷卡类型标记，PICTURE 走图文渲染 */
    type?: string;
  }

  /** 一级导航项 */
  export interface HeaderNavTopItemT extends HeaderNavItemT {
    id: string;
    /** 图卡面板模式（bridge 映射回组件库的 withPicture） */
    with_picture?: boolean;
    children?: Array<HeaderNavItemT & { children?: HeaderNavItemT[] }>;
    shortcut?: HeaderNavItemT[];
  }

  export interface HeaderSourceCodeItemT {
    label: string;
    href: string;
    icon: string;
  }

  export interface HeaderLangOptionT {
    id: string;
    label: string;
    simple: string;
  }

  export interface HeaderUserOptionT {
    id: string;
    label: string;
    target: string;
    url: string;
    /** true 表示执行登出 */
    logout?: boolean;
  }

  export interface HeaderZhDataT {
    nav: HeaderNavTopItemT[];
    source_code: HeaderSourceCodeItemT[];
    lang_options: HeaderLangOptionT[];
    user_options: HeaderUserOptionT[];
  }

  export interface HeaderEnDataT {
    nav: HeaderNavTopItemT[];
    user_options: HeaderUserOptionT[];
  }

  const data: {
    zh: HeaderZhDataT;
    en: HeaderEnDataT;
  };

  export default data;
}

declare module '#content/header/*.yaml' {
  const data: unknown;
  export default data;
}
