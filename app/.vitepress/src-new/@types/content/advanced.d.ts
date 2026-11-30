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

declare module '#content/advanced' {
  export interface AdvancedLinkItemT {
    name: string;
    link: string;
  }

  export interface AdvancedItemT {
    name: string;
    desc: string;
    docs_list?: AdvancedLinkItemT[];
    video_list?: AdvancedLinkItemT[];
    option_list?: AdvancedLinkItemT[];
  }

  export interface AdvancedModuleItemT {
    name: string;
    item_list: AdvancedItemT[];
  }

  export interface AdvancedDataT {
    title: string;
    subhead: string;
    type_docs_label: string;
    type_video_label: string;
    type_practice_label: string;
    modules: AdvancedModuleItemT[];
  }

  const data: {
    zh: AdvancedDataT;
  };

  export default data;
}

declare module '#content/advanced/*.yaml' {
  const data: unknown;
  export default data;
}
