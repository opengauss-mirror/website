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

declare module '#content/member' {
  export interface MemberItemT {
    img: string;
    name: string;
    title?: string;
    company?: string;
    email?: string;
    wider?: string;
  }

  export interface MemberGroupT {
    name: string;
    id?: string;
    git_path?: string;
    email?: string;
    name_text?: string;
    list?: MemberItemT[];
    children?: MemberGroupT[];
    other?: string;
    other1?: string;
    other2?: string;
  }

  export type MemberListT = MemberGroupT[];

  export interface MemberDataT {
    page_title: string;
    git_text: string;
    email_text: string;
    namel_text: string;
    view_board: string;
    board_text: string;
    member_list: MemberListT;
    member_list_old: MemberListT;
  }

  const data: {
    zh: MemberDataT;
    en: MemberDataT;
  };

  export default data;
}

declare module '#content/member/*.yaml' {
  const data: unknown;
  export default data;
}
