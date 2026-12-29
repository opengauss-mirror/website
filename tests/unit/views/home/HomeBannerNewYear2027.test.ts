import { expect, describe, it } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

import homeBannerData from '~@/data/home-banner';
import { SUMMARY_LINK } from '~@/data/url-config';
import geLaptop from '~@/assets/category/home-banners/2027-new-year/geLaptop.jpg';
import geLaptopDark from '~@/assets/category/home-banners/2027-new-year/geLaptop-dark.jpg';
import gtPadV from '~@/assets/category/home-banners/2027-new-year/gtPadV.jpg';
import gtPadVDark from '~@/assets/category/home-banners/2027-new-year/gtPadV-dark.jpg';
import textZh from '~@/assets/category/home-banners/2027-new-year/gtPadV-text.png';
import textEn from '~@/assets/category/home-banners/2027-new-year/en/gtPadV-text.png';
import lePadVZh from '~@/assets/category/home-banners/2027-new-year/lePadV.jpg';
import lePadVZhDark from '~@/assets/category/home-banners/2027-new-year/lePadV-dark.jpg';
import lePadVEn from '~@/assets/category/home-banners/2027-new-year/en/lePadV.jpg';
import lePadVEnDark from '~@/assets/category/home-banners/2027-new-year/en/lePadV-dark.jpg';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../../');

const entries = homeBannerData as any[];

// 2027 元旦 banner：中英各一条，底图（桌面 / pad_h 档）共用一套，小屏档与文字图分语言。
// 文案（中文「聚数启新 笃行致远」/ 英文「Unfold the Data Horizon」）都在文字图与 ≤pad_v 背景图里，
// 因此两条都不写 title/subtitle，改由 alt 承载文案。
const newYearEntries = entries.filter((e: any) => e.bg?.default === geLaptop);
const zhEntry = newYearEntries.find((e: any) => e.locale === 'zh');
const enEntry = newYearEntries.find((e: any) => e.locale === 'en');

/** 复刻 HomeBanner.vue 的 pick：普通值原样返回，断点对象按屏幕分级取，未配置回退 default */
function pick(val: any, size: string) {
  if (val === null || val === undefined) return undefined;
  if (typeof val !== 'object' || Array.isArray(val)) return val;
  return size in val ? val[size] : val.default;
}

/** 复刻 HomeBanner.vue 的 locale 过滤 */
function visibleFor(lang: string) {
  return entries.filter((item: any) => {
    if (!item.locale) return true;
    return item.locale.split(',').map((s: string) => s.trim()).includes(lang);
  });
}

describe('home-banner 数据 — 2027 元旦条目在场', () => {
  it('引用 2027 元旦底图的条目恰好两条（中英各一）', () => {
    expect(newYearEntries).toHaveLength(2);
  });

  it('中文条目与英文条目各占一种 locale，互不混用', () => {
    expect(zhEntry).toBeDefined();
    expect(enEntry).toBeDefined();
    expect(zhEntry.locale).toBe('zh');
    expect(enEntry.locale).toBe('en');
  });

  it('bg_theme 均为 light（浅紫底，banner 文字/指示器走亮色配色）', () => {
    expect(zhEntry.bg_theme).toBe('light');
    expect(enEntry.bg_theme).toBe('light');
  });

  it('两条都排在其语言可见列表的首位（导出顺序即轮播顺序，最新排前面）', () => {
    expect(visibleFor('zh')[0]).toBe(zhEntry);
    expect(visibleFor('en')[0]).toBe(enEntry);
  });

  it('中文条目不对 en 可见，英文条目不对 zh 可见', () => {
    expect(visibleFor('en')).not.toContain(zhEntry);
    expect(visibleFor('zh')).not.toContain(enEntry);
  });
});

describe('home-banner 数据 — 2027 元旦条目按屏宽分档取图', () => {
  it('中文条目 default / laptop / pc / gtPc 用 geLaptop 图（7680x920 桌面档）', () => {
    for (const size of ['default', 'laptop', 'pc', 'gtPc']) {
      expect(pick(zhEntry.bg, size), `bg.${size}`).toBe(geLaptop);
    }
  });

  it('中文条目 pad_h 用 gtPadV 图（4320x1080 平板横屏档）', () => {
    expect(pick(zhEntry.bg, 'pad_h')).toBe(gtPadV);
  });

  it('中文条目 pad_v / phone 用 lePadV 图（3360x736 小屏档，文案已烧在图里）', () => {
    expect(pick(zhEntry.bg, 'pad_v')).toBe(lePadVZh);
    expect(pick(zhEntry.bg, 'phone')).toBe(lePadVZh);
  });

  it('中文条目 bg_dark 与 bg 同分档，逐档换成 -dark 图', () => {
    expect(pick(zhEntry.bg_dark, 'default')).toBe(geLaptopDark);
    expect(pick(zhEntry.bg_dark, 'pc')).toBe(geLaptopDark);
    expect(pick(zhEntry.bg_dark, 'pad_h')).toBe(gtPadVDark);
    expect(pick(zhEntry.bg_dark, 'pad_v')).toBe(lePadVZhDark);
    expect(pick(zhEntry.bg_dark, 'phone')).toBe(lePadVZhDark);
  });

  it('英文条目桌面 / pad_h 档与中文共用同一套底图', () => {
    expect(pick(enEntry.bg, 'default')).toBe(geLaptop);
    expect(pick(enEntry.bg, 'pad_h')).toBe(gtPadV);
    expect(pick(enEntry.bg_dark, 'default')).toBe(geLaptopDark);
    expect(pick(enEntry.bg_dark, 'pad_h')).toBe(gtPadVDark);
  });

  it('英文条目 pad_v / phone 用 en/ 目录的小屏图（图内为英文文案）', () => {
    expect(pick(enEntry.bg, 'pad_v')).toBe(lePadVEn);
    expect(pick(enEntry.bg, 'phone')).toBe(lePadVEn);
    expect(pick(enEntry.bg_dark, 'pad_v')).toBe(lePadVEnDark);
    expect(pick(enEntry.bg_dark, 'phone')).toBe(lePadVEnDark);
  });
});

describe('home-banner 数据 — 2027 元旦文字图只在 >pad_v 屏宽出现', () => {
  it('中文条目用 gtPadV-text.png，pad_v / phone 显式置空', () => {
    expect(pick(zhEntry.text_image_zh, 'default')).toBe(textZh);
    expect(pick(zhEntry.text_image_zh, 'pad_h')).toBe(textZh);
    expect(pick(zhEntry.text_image_zh, 'pad_v')).toBe('');
    expect(pick(zhEntry.text_image_zh, 'phone')).toBe('');
  });

  it('英文条目用 en/gtPadV-text.png，pad_v / phone 显式置空', () => {
    expect(pick(enEntry.text_image_en, 'default')).toBe(textEn);
    expect(pick(enEntry.text_image_en, 'pad_h')).toBe(textEn);
    expect(pick(enEntry.text_image_en, 'pad_v')).toBe('');
    expect(pick(enEntry.text_image_en, 'phone')).toBe('');
  });

  it('两条都不写另一种语言的文字图（避免跨语言串图）', () => {
    expect(zhEntry.text_image_en).toBeUndefined();
    expect(enEntry.text_image_zh).toBeUndefined();
  });
});

describe('home-banner 数据 — 2027 元旦文案与跳转', () => {
  it('无 title / subtitle 文案（标题即文字图内容，避免与图片重复）', () => {
    expect(zhEntry.title_zh).toBe('');
    expect(enEntry.title_en).toBe('');
    expect(zhEntry.subtitle_zh).toBeUndefined();
    expect(enEntry.subtitle_en).toBeUndefined();
  });

  it('中文按钮指向年度总结站，新窗口打开', () => {
    expect(zhEntry.buttons_zh).toEqual([
      { text: '查看您的年度贡献报告', href: SUMMARY_LINK, blank: true },
    ]);
  });

  it('英文按钮指向年度总结站，新窗口打开', () => {
    expect(enEntry.buttons_en).toEqual([
      { text: 'Explore your Year in Review', href: SUMMARY_LINK, blank: true },
    ]);
  });

  it('按钮链接是跨站绝对地址，必须新窗口并留 rel 由组件补 noopener', () => {
    expect(SUMMARY_LINK).toMatch(/^https:\/\//);
    expect(zhEntry.buttons_zh[0].blank).toBe(true);
    expect(enEntry.buttons_en[0].blank).toBe(true);
  });

  it('alt 按语言各写各的：中文条目 alt_zh、英文条目 alt_en（组件只读当前语言的 alt 字段）', () => {
    expect(zhEntry.alt_zh).toContain('聚数启新');
    expect(zhEntry.alt_zh).toContain('笃行致远');
    expect(zhEntry.alt_en).toBeUndefined();
    expect(enEntry.alt_en).toContain('Unfold the Data Horizon');
    expect(enEntry.alt_en).toContain('openGauss');
    expect(enEntry.alt_zh).toBeUndefined();
  });
});

describe('home-banner 图片 — 2027-new-year 资源齐全', () => {
  const imgDir = resolve(rootDir, 'app/.vitepress/src-new/assets/category/home-banners/2027-new-year');
  const files = [
    'geLaptop.jpg',
    'geLaptop-dark.jpg',
    'gtPadV.jpg',
    'gtPadV-dark.jpg',
    'gtPadV-text.png',
    'lePadV.jpg',
    'lePadV-dark.jpg',
    'en/gtPadV-text.png',
    'en/lePadV.jpg',
    'en/lePadV-dark.jpg',
  ];

  it.each(files)('%s 存在且非空', (name) => {
    const p = resolve(imgDir, name);
    expect(existsSync(p), p).toBe(true);
    expect(readFileSync(p).length).toBeGreaterThan(0);
  });
});

describe('HomeBanner.vue — .text-img 尺寸约束（防止超宽横条文字图压到主视觉）', () => {
  const source = readFileSync(resolve(rootDir, 'app/.vitepress/src-new/views/home/HomeBanner.vue'), 'utf-8');
  const styleBlock = (source.match(/<style[^>]*>([\s\S]*?)<\/style>/) ?? ['', ''])[1];
  const textImgBlock = (() => {
    const m = /(?<![A-Za-z-])\.text-img\s*\{/.exec(styleBlock);
    if (!m) return null;
    const openIdx = m.index + m[0].length;
    let depth = 1;
    for (let i = openIdx; i < styleBlock.length; i++) {
      if (styleBlock[i] === '{') depth++;
      else if (styleBlock[i] === '}') {
        depth--;
        if (depth === 0) return styleBlock.slice(openIdx, i);
      }
    }
    return null;
  })();

  it('.text-img 规则块存在', () => {
    expect(textImgBlock).not.toBeNull();
  });

  it('object-fit 为 contain（受 max-width 限制时完整显示，不裁切文字图）', () => {
    expect(textImgBlock).toMatch(/object-fit:\s*contain/);
  });

  it('各断点 max-width 均取栅格变量，与 .title 的 max-width 同源', () => {
    const lines = textImgBlock!.split('\n').filter((l) => /max-width\s*:/.test(l));
    expect(lines.length).toBeGreaterThanOrEqual(4);
    for (const l of lines) {
      expect(l).toMatch(/var\(--o-r-grid-\d+\)/);
      expect(l).not.toMatch(/max-width\s*:\s*\d+%/);
      expect(l).not.toMatch(/max-width\s*:\s*\d+px/);
    }
  });

  it('无 !important、无硬编码 @media 断点（AGENTS.md §4 红线 #5）', () => {
    expect(textImgBlock).not.toContain('!important');
    expect(textImgBlock).not.toMatch(/@media\s*\(/);
  });
});
