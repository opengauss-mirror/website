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

declare module '#content/team-up' {
  export interface TeamUpProcessStepT {
    icon: string;
    step_icon: string;
    title: string;
    list: string[];
  }

  export interface TeamUpProcessT {
    title: string;
    steps: TeamUpProcessStepT[];
  }

  export interface TeamUpDetailItemT {
    title: string;
    desc: string | string[];
    href: string;
    href_title: string;
  }

  export interface TeamUpDetailT {
    title: string;
    list: TeamUpDetailItemT[];
  }

  export interface TeamUpDataT {
    title: string;
    subtitle: string;
    desc: string;
    process: TeamUpProcessT;
    detail: TeamUpDetailT;
  }

  const data: {
    zh: TeamUpDataT;
  };

  export default data;
}

declare module '#content/team-up/*.yaml' {
  const data: unknown;
  export default data;
}
