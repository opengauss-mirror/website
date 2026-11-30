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

declare module '#content/finance' {
  export interface FinanceVersionT {
    title: string;
    descs: string[];
  }

  export interface FinanceAdvantageItemT {
    feature: string;
    img_light: string;
    img_dark: string;
    desc: string;
  }

  export interface FinanceAdvantagesT {
    title: string;
    lists: FinanceAdvantageItemT[];
  }

  export interface FinanceTechnologyItemT {
    title: string;
    desc_lists: string[];
    img_light: string;
    img_dark: string;
  }

  export interface FinanceTechnologiesT {
    title: string;
    tab_lists: FinanceTechnologyItemT[];
  }

  export interface FinanceCasesT {
    title: string;
    case_slugs: string[];
  }

  export interface FinanceInteractionT {
    title: string;
    card_title: string;
    card_desc: string;
    jump_link: string;
  }

  export interface FinanceDownloadT {
    title: string;
    desc: string;
  }

  export interface FinanceDataT {
    version: FinanceVersionT;
    advantages: FinanceAdvantagesT;
    technologies: FinanceTechnologiesT;
    cases: FinanceCasesT;
    interaction: FinanceInteractionT;
    download: FinanceDownloadT;
  }

  const data: {
    zh: FinanceDataT;
  };

  export default data;
}

declare module '#content/finance/*.yaml' {
  const data: unknown;
  export default data;
}
