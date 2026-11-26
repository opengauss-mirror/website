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

declare module '#content/quick-start' {
  export interface QuickStartLinkItemT {
    name: string;
    link: string;
  }

  export interface QuickStartModuleTypeT {
    name: string;
    desc: string;
    list: QuickStartLinkItemT[];
  }

  export interface QuickStartModuleItemT {
    name: string;
    module_types: QuickStartModuleTypeT[];
  }

  export interface QuickStartDataT {
    title: string;
    module: QuickStartModuleItemT[];
  }

  const data: {
    zh: QuickStartDataT;
  };

  export default data;
}

declare module '#content/quick-start/*.yaml' {
  const data: unknown;
  export default data;
}
