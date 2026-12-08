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

declare module '#content/ogmemory' {
  export interface OgmemoryApiItemT {
    /** HTTP 方法与路径，如 POST /api/v1/compose */
    endpoint: string;
    /** 接口说明 */
    desc: string;
  }

  export interface OgmemoryQuickstartCardItemT {
    title: string;
    /** 卡片右上按钮文案 */
    btn_text: string;
    /** 文档链接，{DOCS_ORIGIN} 占位符消费时替换为 VITE_DOCS_ORIGIN */
    href: string;
    /** 代码块整段文本（yaml literal block，含换行与空格缩进），模板以 pre 渲染 */
    code?: string;
    /** 是否用 code-example 高亮容器包裹代码块 */
    code_example?: boolean;
    /** 段落说明（最佳实践卡片） */
    desc?: string;
    /** HTTP API 列表（最佳实践卡片） */
    apis?: OgmemoryApiItemT[];
  }

  export interface OgmemoryDesignItemT {
    /** 内联 SVG（?raw），模板经 createSvgIcon 消费 */
    icon: string;
    title: string;
    desc: string;
  }

  export interface OgmemoryFaqItemT {
    /** 问题文本（自带「1、」序号前缀） */
    question: string;
    answer: string;
  }

  export interface OgmemoryDataT {
    banner: {
      title: string;
      subtitle: string;
      background: string;
    };
    quickstart: {
      title: string;
      cards: OgmemoryQuickstartCardItemT[];
    };
    design: {
      title: string;
      footer_text: string;
      footer_href: string;
      list: OgmemoryDesignItemT[];
    };
    case: {
      title: string;
      card_title: string;
      desc: string;
      link_text: string;
      href: string;
    };
    faq: {
      title: string;
      list: OgmemoryFaqItemT[];
    };
  }

  const data: {
    zh: OgmemoryDataT;
  };

  export default data;
}

declare module '#content/ogmemory/*.yaml' {
  const data: unknown;
  export default data;
}
