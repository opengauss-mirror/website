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

declare module '#content/migration' {
  export interface MigrationAdvantageItemT {
    icon: string;
    title: string;
    desc: string;
  }

  export interface MigrationFeatureItemT {
    /** 'right' 为圆点图标标记；'1.'/'2.' 等为序号文本（字符串，勿数值化） */
    icon: string;
    title?: string;
    desc?: string;
  }

  export interface MigrationDetailItemT {
    title: string;
    desc?: string;
    show_line: boolean;
    feature?: string;
    features?: MigrationFeatureItemT[];
  }

  export interface MigrationRequirementItemT {
    title: string;
    desc: string;
  }

  export interface MigrationStepItemT {
    id: string;
    step_name: string;
    icon_selected: string;
    icon_unselected: string;
    desc: string;
    href: string;
    detail: MigrationDetailItemT[];
    requirement?: MigrationRequirementItemT[];
  }

  export interface MigrationStepT {
    title: string;
    sub_title: string;
    requirement_text: string;
    view_detail_text: string;
    list: MigrationStepItemT[];
  }

  export interface MigrationVideoT {
    title: string;
    btn_text: string;
    list: Array<{ title: string, href: string }>;
  }

  export interface MigrationPracticeT {
    title: string;
    read_case_text: string;
    visit_official_site_text: string;
    type_text: string;
    list: Array<{ title: string, desc: string, case_href: string, official_href: string }>;
  }

  export interface MigrationInteractiveT {
    title: string;
    visit_area_text: string;
    list: Array<{ title: string, desc: string, href: string }>;
  }

  export interface MigrationDownloadT {
    title: string;
    desc: string;
    btn_text: string;
    href: string;
  }

  export interface MigrationDataT {
    banner: { title: string };
    advantage: { title: string; list: MigrationAdvantageItemT[] };
    step: MigrationStepT;
    video: MigrationVideoT;
    practice: MigrationPracticeT;
    interactive: MigrationInteractiveT;
    download: MigrationDownloadT;
  }

  const data: {
    zh: MigrationDataT;
  };

  export default data;
}

declare module '#content/migration/*.yaml' {
  const data: unknown;
  export default data;
}
