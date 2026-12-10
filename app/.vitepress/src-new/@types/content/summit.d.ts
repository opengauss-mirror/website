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
  /** 顶部横幅（仅报名链接入数据；视觉资源与按钮文案固化在组件内，见 SummitBanner.vue） */
  export interface Summit2026BannerDataT {
    /** 报名按钮跳转地址（绝对 URL 直写） */
    link: string;
  }

  /** 大会简介（区块标题与英文水印固化在组件内） */
  export interface Summit2026IntroDataT {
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
    list: Summit2026SubForumTabItemT[];
  }

  /** 会议日程（区块标题/水印/日期角标/页签文案/时段划分固化在组件内，见 SummitAgenda.vue） */
  export interface Summit2026AgendaDataT {
    /** 主论坛议程条目数组；上午/下午时段由组件按条目起始小时分组渲染 */
    main_forum: Summit2026AgendaSessionItemT[];
    sub_forum: Summit2026SubForumDataT;
  }

  export interface Summit2026GuestItemT {
    avatar: string;
    name: string;
    post: string;
  }

  /** 活动嘉宾（区块标题与英文水印固化在组件内） */
  export interface Summit2026GuestsDataT {
    list: Summit2026GuestItemT[];
  }

  export interface Summit2026PartnerItemT {
    /** 类别，如 主办单位 / 协办单位 */
    title: string;
    name: string;
  }

  /** 共建单位（区块标题与英文水印固化在组件内） */
  export interface Summit2026PartnerDataT {
    content: Summit2026PartnerItemT[];
  }

  export interface Summit2026ReviewItemT {
    title: string;
    link: string;
  }

  /** 精彩回顾（区块标题与英文水印固化在组件内） */
  export interface Summit2026ReviewDataT {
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
