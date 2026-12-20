import { expect, describe, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '../../../../');
const homeShowCasePath = resolve(repoRoot, 'app/.vitepress/src-new/views/home/HomeShowCase.vue');

/** 读取案例数据源：构建期由 createContentLoader 扫描 user-practice md 页面 */
function readShowcaseCases(locale: 'zh' | 'en') {
  const practiceDir = join(repoRoot, 'app', locale, 'user-practice');
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else if (entry.endsWith('.md')) files.push(full);
    }
  };
  walk(practiceDir);
  return files.map((f) => {
    const { data, content } = matter(readFileSync(f, 'utf-8'));
    return {
      file: f,
      isCase: data.category === 'showcase',
      detail: data.detail,
      officialPath: data.officialPath || '',
      hasBody: content.trim() !== '',
    };
  });
}

describe('HomeShowCase — 案例列表不做 detail 过滤', () => {
  const src = readFileSync(homeShowCasePath, 'utf-8');
  const idx = src.indexOf('data.reduce');
  const reduceBlock = src.slice(idx, idx + 400);

  it('reduce 起点存在', () => {
    expect(idx).toBeGreaterThan(-1);
  });

  it('不再用 detail === false 丢弃案例（无详情页的案例也要出现在板块里）', () => {
    expect(reduceBlock).not.toContain('curr.detail === false');
    expect(src).not.toContain('curr.detail === false');
  });

  it('仍保留 id 缺失守卫', () => {
    expect(reduceBlock).toContain('!curr.id');
  });
});

describe('HomeShowCase — 无站内详情页时用 officialPath 兜底', () => {
  const src = readFileSync(homeShowCasePath, 'utf-8');

  it('存在 caseLink，detail 为真走站内路径，否则兜底 officialPath', () => {
    const body = src.slice(src.indexOf('const caseLink'), src.indexOf('const caseLink') + 400);
    expect(body).toContain('item.detail ? `/${item.path}`');
    expect(body).toContain('item.officialPath');
  });

  it('卡片的跳转地址与 v-for key 都用 caseLink，不再手拼 `/${item.path}`', () => {
    expect(src).toContain(':href="caseLink(item as ShowCaseData)"');
    expect(src).toContain(':key="caseLink(item as ShowCaseData)"');
    expect(src).not.toContain(':href="`/${item.path}`"');
  });
});

describe('案例数据源 — 兜底地址确实可用', () => {
  for (const locale of ['zh', 'en'] as const) {
    const cases = readShowcaseCases(locale).filter((c) => c.isCase);

    it(`${locale} 存在 detail 为 false 的案例（兜底分支不是死代码）`, () => {
      expect(cases.filter((c) => c.detail !== true).length).toBeGreaterThan(0);
    });

    it(`${locale} 所有无详情页的案例都有 officialPath，不会退化成死链`, () => {
      const broken = cases.filter((c) => c.detail !== true && !c.officialPath);
      expect(broken.map((c) => c.file)).toEqual([]);
    });

    it(`${locale} 无详情页且正文为空的案例已被 SSG 排除，只能靠 officialPath 跳转`, () => {
      const excluded = cases.filter((c) => c.detail !== true && !c.hasBody);
      expect(excluded.length).toBeGreaterThan(0);
      expect(excluded.every((c) => c.officialPath !== '')).toBe(true);
    });
  }
});
