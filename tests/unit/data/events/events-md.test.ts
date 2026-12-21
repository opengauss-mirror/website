import { expect, describe, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'fs';
import { resolve, dirname, join } from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import { pickEvents, type EventPageT } from '~@/data/events/event-md-utils';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../../');

// ---- 纯逻辑：pickEvents 对合成页面的处理 ----

const pages: EventPageT[] = [
  { url: '/zh/events/2026-07-10/meetup.html', frontmatter: { category: 'events', date: '2026-07-10', title: '近期活动', label: '线下', location: '广州', link: '/zh/events/2026-07-10/meetup.html' } },
  { url: '/zh/events/2021-05-31/meetup.html', frontmatter: { category: 'events', date: '2021-05-31', title: '较早活动', label: 'Meetup', label2: '线下' } },
  { url: '/zh/events/meetup.html', frontmatter: { category: 'events', title: '无日期页面' } },
  { url: '/zh/events/list/index.html', frontmatter: { category: 'events-overview', date: '2026-01-01', title: '列表页自身' } },
  { url: '/zh/events/2020-08-06/meetup.html', frontmatter: { category: 'events', title: '日期从目录兜底', label: '线上' } },
];

describe('pickEvents 归一化逻辑', () => {
  const list = pickEvents(pages, ['events']);

  it('过滤非 events 分类与无日期页面', () => {
    expect(list.map((v) => v.title)).toEqual(['近期活动', '较早活动', '日期从目录兜底']);
  });

  it('按日期倒序排列', () => {
    const dates = list.map((v) => v.date);
    expect(dates).toEqual(['2026-07-10', '2021-05-31', '2020-08-06']);
  });

  it('date 缺省时取 URL 中的日期目录段', () => {
    expect(list.find((v) => v.title === '日期从目录兜底')?.date).toBe('2020-08-06');
  });

  it('label 不含线上/线下语义时回退 label2', () => {
    expect(list.find((v) => v.title === '较早活动')?.label).toBe('线下');
  });

  it('link 缺省时回退 URL，time 缺省时回退 date', () => {
    const fallback = list.find((v) => v.title === '日期从目录兜底');
    expect(fallback?.link).toBe('zh/events/2020-08-06/meetup.html');
    expect(fallback?.time).toBe('2020-08-06');
  });
});

// ---- 真实数据源：app/zh/events/**/*.md 与 app/en/events/**/*.md ----

const collectMdPages = (dir: string): EventPageT[] => {
  const walk = (d: string): EventPageT[] =>
    readdirSync(d).flatMap((name) => {
      const full = join(d, name);
      if (statSync(full).isDirectory()) return walk(full);
      if (!name.endsWith('.md')) return [];
      const { data } = matter(readFileSync(full, 'utf-8'));
      return [{ url: '/' + full.replace(resolve(rootDir, 'app'), '').replace(/\.md$/, '.html'), frontmatter: data as Record<string, unknown> }];
    });
  return walk(resolve(rootDir, dir));
};

describe('真实 zh events md 可组成活动列表', () => {
  const list = pickEvents(collectMdPages('app/zh/events'), ['events']);

  it('条目数量合理且均含 date / title / link', () => {
    expect(list.length).toBeGreaterThanOrEqual(60);
    expect(list.every((v) => /^\d{4}-\d{2}-\d{2}$/.test(v.date))).toBe(true);
    expect(list.every((v) => v.title && v.link)).toBe(true);
  });

  it('最新活动（2026-07-10 广州站）在列且格式 / 城市正确', () => {
    const latest = list[0];
    expect(latest.date).toBe('2026-07-10');
    expect(latest.title).toContain('欢迎报名');
    expect(latest.label).toBe('线下');
    expect(latest.location).toBe('广州');
  });

  it('列表按日期倒序', () => {
    const dates = list.map((v) => v.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe('真实 en events md 可组成活动列表', () => {
  const list = pickEvents(collectMdPages('app/en/events'), ['event', 'events']);

  it('过滤列表页与无日期页面，保留含 date 的活动', () => {
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((v) => /^\d{4}-\d{2}-\d{2}$/.test(v.date))).toBe(true);
    expect(list.some((v) => v.date === '2021-04-17')).toBe(true);
  });
});
