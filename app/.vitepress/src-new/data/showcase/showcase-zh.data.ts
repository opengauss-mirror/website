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

import { createContentLoader, defineLoader } from 'vitepress';
import { ShowCaseData } from '.';
import { caseLastModified } from './git-last-modified';

// 案例分类 id（frontmatter.id，英文）-> 中文分类名，用于归一化 md 中可能中英文混写的 industry
const INDUSTRY_ZH: Record<string, string> = {
  Finance: '金融',
  Carrier: '运营商',
  Internet: '互联网',
  Manufacture: '制造',
  Energy: '能源',
  DBV: 'DBV',
  ISV: 'ISV',
  Education: '教育',
  Bigbusiness: '大企业',
  Medical: '医疗',
  Others: '其他',
  Government: '政府',
  Transport: '交通',
  AI: 'AI场景',
};

/** 标题按中文拼音的字母序比较（zh-CN 排序规则）；Collator 建一次复用，别在比较函数里反复构造 */
const zhCollator = new Intl.Collator('zh-CN', { sensitivity: 'base' });

declare const data: ShowCaseData[];
export { data };

export default defineLoader(
  createContentLoader('zh/user-practice/**/*.md', {
    includeSrc: false,
    render: false,
    transform(data) {
      return data
        .filter((p) => p.frontmatter.category === 'showcase')
        .map((p) => {
          const fm = p.frontmatter;
          const id = fm.id || '';
          return {
            title: fm.title || fm.company || '',
            company: fm.company || fm.title || '',
            summary: fm.summary || '',
            industry: INDUSTRY_ZH[id] || fm.industry || '',
            id,
            // detail === true 表示该案例有站内详情页，列表卡片展示“案例详情”按钮
            detail: fm.detail === true,
            officialPath: fm.officialPath || '',
            path: p.url.replace(/^\//, '').replace(/\.html$/, ''),
            lastModified: caseLastModified(`${p.url.replace(/^\//, '').replace(/\.html$/, '').replace(/\/$/, '')}/index.md`),
          };
        })
        // 拼音序为主，同音/同名（如多个「某公司」）再按 path 兜底，保证构建产物顺序稳定
        .sort((a, b) => zhCollator.compare(a.title, b.title) || a.path.localeCompare(b.path));
    },
  })
);
