import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'fs';
import { resolve, dirname, join } from 'path';
import { fileURLToPath } from 'url';
import matter from 'gray-matter';
import { ACTIVITY_TYPE, resolveActivityType, toCalendarEvents, toCalendarSummits } from '~@/views/home/calendar-data';
import { pickEvents, type EventPageT } from '~@/data/events/event-md-utils';
import summitData from '~@/data/summit';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../..');

// 真实数据源：首页日历的 listData 现由 createContentLoader 读取 zh events md 而来，
// 单测里用相同的 pickEvents 归一化逻辑直接解析仓库内 md 做一致性校验
const zhEventPages: EventPageT[] = (() => {
  const walk = (d: string): EventPageT[] =>
    readdirSync(d).flatMap((name) => {
      const full = join(d, name);
      if (statSync(full).isDirectory()) return walk(full);
      if (!name.endsWith('.md')) return [];
      const { data } = matter(readFileSync(full, 'utf-8'));
      return [{ url: '/' + full.replace(resolve(rootDir, 'app'), '').replace(/\.md$/, '.html'), frontmatter: data as Record<string, unknown> }];
    });
  return walk(resolve(rootDir, 'app/zh/events'));
})();
const zhEvents = pickEvents(zhEventPages, ['events']);

describe('resolveActivityType', () => {
  it('中文线上/线下/混合分别映射为 2/1/3', () => {
    expect(resolveActivityType('线上')).toBe(ACTIVITY_TYPE.ONLINE);
    expect(resolveActivityType('线下')).toBe(ACTIVITY_TYPE.OFFLINE);
    expect(resolveActivityType('线上 + 线下')).toBe(ACTIVITY_TYPE.BOTH);
  });

  it('英文 Online/Offline 同样识别', () => {
    expect(resolveActivityType('Online')).toBe(ACTIVITY_TYPE.ONLINE);
    expect(resolveActivityType('OFFLINE')).toBe(ACTIVITY_TYPE.OFFLINE);
  });

  it('城市名等无法识别的地点按线下处理，缺省也按线下', () => {
    expect(resolveActivityType('南京')).toBe(ACTIVITY_TYPE.OFFLINE);
    expect(resolveActivityType(undefined)).toBe(ACTIVITY_TYPE.OFFLINE);
  });
});

describe('toCalendarEvents', () => {
  const raw = [
    { date: '2026-01-05', title: '线上活动', location: '线上', link: '/zh/events/a.html' },
    { date: '2026-01-06', title: '城市活动', location: '上海', link: '/zh/events/b.html' },
    { title: '无日期数据', location: '北京', link: '/zh/events/c.html' },
  ];

  it('过滤无日期数据，其余条目保留', () => {
    const list = toCalendarEvents(raw);
    expect(list).toHaveLength(2);
    expect(list.map((v) => v.start_date)).toEqual(['2026-01-05', '2026-01-06']);
  });

  it('id 为负数且连续，避免与会议接口的正数自增 id 冲突', () => {
    const list = toCalendarEvents(raw);
    expect(list.map((v) => v.id)).toEqual([-1, -2]);
    expect(list.every((v) => v.id < 0)).toBe(true);
  });

  it('线上活动地址留空，城市活动地址保留城市名', () => {
    const list = toCalendarEvents(raw);
    expect(list[0].address).toBe('');
    expect(list[0].activity_type).toBe(ACTIVITY_TYPE.ONLINE);
    expect(list[1].address).toBe('上海');
    expect(list[1].activity_type).toBe(ACTIVITY_TYPE.OFFLINE);
  });

  it('start_date / end_date / content_url 与源数据对齐', () => {
    const list = toCalendarEvents(raw);
    expect(list[1].end_date).toBe('2026-01-06');
    expect(list[1].content_url).toBe('/zh/events/b.html');
  });
});

describe('toCalendarSummits', () => {
  it('link 映射为 url，dates 缺省时回退 start_date', () => {
    const list = toCalendarSummits([
      { id: 20261216, name: 'Summit 2026', link: '/zh/summit/summit2026/', start_date: '2026-12-16', end_date: '2026-12-16', activity_type: '线上 + 线下' },
      { name: 'Summit 2027', link: '/zh/summit/summit2027/', start_date: '2027-12-16', activity_type: '线上' },
    ]);
    expect(list[0].url).toBe('/zh/summit/summit2026/');
    expect(list[0].dates).toEqual(['2026-12-16']);
    expect(list[1].dates).toEqual(['2027-12-16']);
    expect(list[1].end_date).toBe('2027-12-16');
  });

  it('activity_type 字符串按 resolveActivityType 转数字', () => {
    const list = toCalendarSummits([
      { name: 'A', activity_type: '线上 + 线下' },
      { name: 'B', activity_type: '线上' },
    ]);
    expect(list[0].activity_type).toBe(ACTIVITY_TYPE.BOTH);
    expect(list[1].activity_type).toBe(ACTIVITY_TYPE.ONLINE);
  });
});

describe('真实数据源映射结果符合组件字段约定', () => {
  it('zh 活动映射后条目数与源数据中含 date 的条目数一致，日期均为 YYYY-MM-DD', () => {
    const source = zhEvents.filter((item) => Boolean(item.date));
    const list = toCalendarEvents(zhEvents);
    expect(list).toHaveLength(source.length);
    expect(list.every((v) => /^\d{4}-\d{2}-\d{2}$/.test(v.start_date))).toBe(true);
  });

  it('峰会映射后每条都有名称、详情链接与合法日期', () => {
    const list = toCalendarSummits(summitData);
    expect(list.length).toBe(summitData.length);
    expect(list.every((v) => v.name && v.url.startsWith('/'))).toBe(true);
    expect(list.every((v) => v.dates.length && v.dates.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))).toBe(true);
  });
});
