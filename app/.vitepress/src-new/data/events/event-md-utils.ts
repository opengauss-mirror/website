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

// 活动列表数据源归一：app/{zh,en}/events/**/*.md 的 frontmatter 是唯一维护入口，
// 这里做纯函数归一化，供 events-zh.data.ts / events-en.data.ts（createContentLoader）复用。
// 不引入 vitepress / 静态资源，保证可被单元测试直接调用。

export interface EventPageT {
  url: string;
  frontmatter: Record<string, unknown>;
}

export interface EventRecordT {
  title: string;
  time: string;
  date: string;
  tags: string;
  label: string;
  location: string;
  img: string;
  img_mobile: string;
  link: string;
  path: string;
  author: string;
  summary: string;
}

/** 举办格式语义：label / label2 中取含线上 / 线下（或英文 online / offline）的一项 */
const FORMAT_RE = /线上|线下|online|offline/i;
/** frontmatter 未写 date 时的兜底：取 URL 中的 YYYY-MM-DD 日期目录段 */
const DATE_IN_URL_RE = /\/(\d{4}-\d{2}-\d{2})\//;

const asText = (value: unknown): string => {
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join('、');
  return '';
};

// YAML 会把未加引号的 2021-05-31 解析成 Date，统一还原为 YYYY-MM-DD 文本
const asDateText = (value: unknown): string => {
  if (value instanceof Date) {
    const d = new Date(value);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return asText(value).slice(0, 10);
};

const normalizeEvent = (page: EventPageT, categories: Set<string>): EventRecordT | null => {
  const fm = page.frontmatter;
  if (!categories.has(asText(fm.category))) return null;
  const date = asDateText(fm.date) || page.url.match(DATE_IN_URL_RE)?.[1] || '';
  // 无日期的页面（历史专题页等）不进活动列表
  if (!date) return null;
  const label = [fm.label, fm.label2].map(asText).find((v) => FORMAT_RE.test(v)) || '';
  const link = asText(fm.link) || page.url.replace(/^\//, '');
  const img = asText(fm.img);
  return {
    title: asText(fm.title),
    time: asText(fm.time) || date,
    date,
    tags: asText(fm.tags),
    label,
    location: asText(fm.location),
    img,
    img_mobile: asText(fm.img_mobile) || img,
    link,
    path: link,
    author: asText(fm.author),
    summary: asText(fm.summary),
  };
};

/** 按 category 挑出活动页面，按日期倒序（与旧列表页行为一致） */
export const pickEvents = (pages: EventPageT[], categories: string[]): EventRecordT[] => {
  const allowed = new Set(categories);
  return pages
    .map((page) => normalizeEvent(page, allowed))
    .filter((item): item is EventRecordT => item !== null)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
};
