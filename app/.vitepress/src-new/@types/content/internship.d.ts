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

declare module '#content/internship' {
  export interface InternshipStepItemT {
    id: 'apply' | 'receive' | 'submit' | 'salary';
    /** ./images/*.svg?raw 内联图标（createSvgIcon 消费） */
    icon: string;
  }

  export interface InternshipIntroT {
    title: string;
    steps: InternshipStepItemT[];
    notes: string[];
  }

  export interface InternshipApplyT {
    test_task_url: string;
    summary: string;
    /** 「注意: 」标签下的条目列表，可追加 */
    attentions: string[];
    template_file: string;
    template_filename: string;
  }

  export interface InternshipOtherLinkT {
    text: string;
    url: string;
  }

  export interface InternshipReceiveT {
    email_template_file: string;
    email_template_filename: string;
    other_internships: {
      desc: string;
      links: InternshipOtherLinkT[];
      attentions: string[];
    };
  }

  export interface InternshipSubmitExtraT {
    label: string;
    text: string;
  }

  export interface InternshipSubmitT {
    flow_img_light: string;
    flow_img_dark: string;
    ai_coding_url: string;
    /** 内置注意1/注意2之后的追加注意项，可为空 */
    attentions: InternshipSubmitExtraT[];
  }

  export interface InternshipSalaryT {
    cert_template_file: string;
    cert_template_filename: string;
    /** 「注意: 」标签下的条目列表（逐条 <p> 渲染），可追加 */
    attentions: string[];
  }

  export interface InternshipTaskItemT {
    title: string;
    url: string;
    desc: string;
  }

  export interface InternshipTasksT {
    title: string;
    link_text: string;
    view_all_text: string;
    view_all_url: string;
    list: InternshipTaskItemT[];
  }

  export interface InternshipRewardCardT {
    id: 'salary' | 'certificate' | 'outstanding';
    /** ./images/*.svg?raw 内联图标（createSvgIcon 消费） */
    icon: string;
    bg_light: string;
    bg_dark: string;
  }

  export interface InternshipRewardT {
    title: string;
    cards: InternshipRewardCardT[];
  }

  export interface InternshipFaqT {
    title: string;
  }

  export interface InternshipConsultT {
    title: string;
    tip: string;
    contact_label: string;
    /** <img> 消费的二维码图（无 ?raw，解析为带 hash 的资源 URL） */
    qr_code_light: string;
    qr_code_dark: string;
  }

  export interface InternshipDataT {
    contact_email: string;
    intro: InternshipIntroT;
    apply: InternshipApplyT;
    receive: InternshipReceiveT;
    submit: InternshipSubmitT;
    salary: InternshipSalaryT;
    tasks: InternshipTasksT;
    reward: InternshipRewardT;
    faq: InternshipFaqT;
    consult: InternshipConsultT;
  }

  const data: {
    zh: InternshipDataT;
  };

  export default data;
}
