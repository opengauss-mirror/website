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

declare module '#content/summit/summit2026' {
  /** 顶部横幅 */
  export interface Summit2026BannerDataT {
    /** PC 背景图 */
    bg: string;
    /** 平板背景图 */
    bg_pad: string;
    /** 移动端背景图 */
    bg_mo: string;
    /** 主视觉文字图 */
    text_img: string;
    /** text_img 的无障碍替代文本 */
    text_alt: string;
    /** 报名按钮文案；跳转地址由组件内 EVENTS01_LINK 拼接 */
    link_title: string;
  }

  /** 大会简介 */
  export interface Summit2026IntroDataT {
    title: string;
    /** 标题背景英文水印 */
    title_bg: string;
    /** 简介段落，按顺序成段渲染 */
    desc: string[];
  }

  export interface Summit2026AgendaPersonItemT {
    name: string;
    /** 职务，可省略（如「特邀嘉宾」「获奖代表」） */
    post?: string;
  }

  export interface Summit2026AgendaSessionItemT {
    /** 起止时间，如 10:15-10:50 */
    time: string;
    /** 议题，多条议题以 \n 分隔，同格内分行展示 */
    title: string;
    persons?: Summit2026AgendaPersonItemT[];
  }

  /** 主论坛议程时段（上午 / 下午） */
  export interface Summit2026AgendaPeriodItemT {
    label: string;
    sessions: Summit2026AgendaSessionItemT[];
  }

  export interface Summit2026SubForumHostT {
    name: string;
    /** 职务，留空则不渲染 */
    post?: string;
  }

  export interface Summit2026SubForumItemT {
    time: string;
    title: string;
    host: Summit2026SubForumHostT;
  }

  export interface Summit2026SubForumTabItemT {
    /** 分论坛页签文案 */
    tab_title: string;
    /** 会场 */
    location: string;
    items: Summit2026SubForumItemT[];
  }

  export interface Summit2026SubForumDataT {
    /** 时段标签（下午） */
    label: string;
    list: Summit2026SubForumTabItemT[];
  }

  export interface Summit2026AgendaDataT {
    title: string;
    title_bg: string;
    /** 中文日期文案，如 12月16日 */
    date: string;
    /** 拉丁字母日期角标，如 DEC 16；非英文站点文案，故不用 _en 后缀 */
    date_latin: string;
    /** 主论坛 / 分论坛页签文案，下标即 tabType */
    forum_list: string[];
    main_forum: Summit2026AgendaPeriodItemT[];
    sub_forum: Summit2026SubForumDataT;
  }

  export interface Summit2026GuestItemT {
    avatar: string;
    name: string;
    post: string;
  }

  export interface Summit2026GuestsDataT {
    title: string;
    title_bg: string;
    list: Summit2026GuestItemT[];
  }

  export interface Summit2026PartnerItemT {
    /** 类别，如 主办单位 / 协办单位 */
    title: string;
    name: string;
  }

  export interface Summit2026PartnerDataT {
    title: string;
    title_bg: string;
    content: Summit2026PartnerItemT[];
  }

  export interface Summit2026ReviewItemT {
    title: string;
    link: string;
  }

  export interface Summit2026ReviewDataT {
    title: string;
    title_bg: string;
    list: Summit2026ReviewItemT[];
  }

  export interface Summit2026DataT {
    banner: Summit2026BannerDataT;
    intro: Summit2026IntroDataT;
    agenda: Summit2026AgendaDataT;
    guests: Summit2026GuestsDataT;
    partner: Summit2026PartnerDataT;
    review: Summit2026ReviewDataT;
  }

  const data: {
    zh: Summit2026DataT;
  };

  export default data;
}

declare module '#content/summit/summit2026/*.yaml' {
  const data: unknown;
  export default data;
}
