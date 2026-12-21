import { expect, describe, it } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

import homeBannerData from '~@/data/home-banner';
import banner605 from '~@/assets/category/home-banners/banner-605.png';
import banner605Mo from '~@/assets/category/home-banners/banner-605_mo.png';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../../');

const entries = homeBannerData as any[];

// 版本发布 banner：当前为 7.0.0-LTS（bg 沿用 banner-605 图；6.0.6 / 6.0.5 / RC3 等历史版本条目已下线）
const VERSION_TITLE_ZH = 'openGauss 7.0.0-LTS 版本正式发布';
const VERSION_TITLE_EN = 'openGauss Officially Releases Version 7.0.0 LTS';

const RC3_TITLE_ZH = 'openGauss 7.0.0-RC3 版本正式发布';
const OLD_605_TITLE_ZH = 'openGauss 6.0.5 版本正式发布';
const OLD_606_TITLE_ZH = 'openGauss 6.0.6 版本正式发布';

function foldBanner(raw: any, langCode: string) {
  const s = (field: string) => raw[`${field}_${langCode}`] ?? raw[field];
  const bgProxy = (map: Record<string, string>) => new Proxy(map, { get: (t, p) => (p in t ? Reflect.get(t, p) : t.default) });
  const buttons = ((s('buttons') ?? []) as any[]).slice(0, 2).map((btn) => ({
    text: btn.text ?? '',
    link: btn.href ?? '',
    target: btn.blank ? '_blank' : '_self',
  }));
  return {
    bg: raw.bg ? bgProxy(raw.bg) : null,
    bgDark: raw.bg_dark ? bgProxy(raw.bg_dark) : null,
    isLightBg: raw.bg_theme === 'light',
    title: s('title') ?? '',
    titleMb: raw[`title_mb_${langCode}`] ?? [],
    subtitle: s('subtitle') ?? '',
    desc: s('desc') ?? [],
    buttons,
    link: s('href') ?? buttons[0]?.link ?? '',
    target: raw.is_blank ? '_blank' : buttons[0]?.target ?? '_self',
    textImg: raw[`text_image_${langCode}`] ?? '',
    textImgMb: raw[`text_image_mb_${langCode}`] ?? '',
    className: raw.class_name ?? '',
    rightInset: raw.attach ?? '',
    rightLink: raw.attach_href ?? '',
  };
}

const versionEntry = entries.find((e: any) => e.title_zh === VERSION_TITLE_ZH);

describe('home-banner 数据 — LTS 版本条目 schema validation', () => {
  it('LTS entry exists in home-banner data', () => {
    expect(versionEntry).toBeDefined();
  });

  it('locale includes both zh and en (merged bilingual entry)', () => {
    expect(versionEntry.locale).toBe('zh,en');
  });

  it('bg.default references banner-605.png (image inherited)', () => {
    expect(versionEntry.bg.default).toBe(banner605);
  });

  it('bg.pad_v and bg.phone reference banner-605_mo.png (image inherited)', () => {
    expect(versionEntry.bg.pad_v).toBe(banner605Mo);
    expect(versionEntry.bg.phone).toBe(banner605Mo);
  });

  it('bg_theme is light (black text on light background)', () => {
    expect(versionEntry.bg_theme).toBe('light');
  });

  it('title_zh is correct', () => {
    expect(versionEntry.title_zh).toBe(VERSION_TITLE_ZH);
  });

  it('title_en is correct', () => {
    expect(versionEntry.title_en).toBe(VERSION_TITLE_EN);
  });

  it('buttons_zh[0] is 立即查看 → download lts, new tab', () => {
    expect(versionEntry.buttons_zh[0]).toEqual({ text: '立即查看', href: '/zh/download/?version=lts', blank: true });
  });

  it('buttons_en[0] is Learn More → download lts, new tab', () => {
    expect(versionEntry.buttons_en[0]).toEqual({ text: 'Learn More', href: '/en/download/?version=lts', blank: true });
  });

  it('class_name is banner-version', () => {
    expect(versionEntry.class_name).toBe('banner-version');
  });
});

describe('home-banner 数据 — deprecated entries removed', () => {
  it('7.0.0-RC3 entry is removed', () => {
    const rc3 = entries.find((e: any) => e.title_zh === RC3_TITLE_ZH);
    expect(rc3).toBeUndefined();
  });

  it('old 6.0.5 dark-theme / news-link entry is removed', () => {
    const old605 = entries.find((e: any) => e.title_zh === OLD_605_TITLE_ZH);
    expect(old605).toBeUndefined();
  });

  it('6.0.6 entry is removed (superseded by 7.0.0-LTS)', () => {
    const old606 = entries.find((e: any) => e.title_zh === OLD_606_TITLE_ZH);
    expect(old606).toBeUndefined();
  });

  it('no entry references the RC3 banner image anymore', () => {
    const bgValues = (e: any) => [e.bg, e.bg_dark].filter(Boolean).flatMap((m: any) => Object.values(m));
    const rc3ImgUsers = entries.filter(
      (e: any) => bgValues(e).some((v: string) => typeof v === 'string' && (v.includes('banner700_RC3.png') || v.includes('banner700_RC3_mo.png')))
    );
    expect(rc3ImgUsers.length).toBe(0);
  });

  it('no entry links to the old 6.0.5 news article anymore', () => {
    const oldNewsLinkUsers = entries.filter(
      (e: any) => e.href_zh === 'https://opengauss.org/zh/news/2026-05-15-605/'
    );
    expect(oldNewsLinkUsers.length).toBe(0);
  });
});

describe('home-banner 数据 — LTS 条目 image files exist', () => {
  const imgDir = resolve(rootDir, 'app/.vitepress/src-new/assets/category/home-banners');

  it('banner-605.png exists and is non-empty', () => {
    const p = resolve(imgDir, 'banner-605.png');
    expect(existsSync(p)).toBe(true);
    expect(readFileSync(p).length).toBeGreaterThan(0);
  });

  it('banner-605_mo.png exists and is non-empty', () => {
    const p = resolve(imgDir, 'banner-605_mo.png');
    expect(existsSync(p)).toBe(true);
    expect(readFileSync(p).length).toBeGreaterThan(0);
  });
});

describe('home-banner 数据 — LTS 条目 target pages exist', () => {
  it('zh download page exists', () => {
    expect(existsSync(resolve(rootDir, 'app/zh/download/index.md'))).toBe(true);
  });

  it('en download page exists', () => {
    expect(existsSync(resolve(rootDir, 'app/en/download/index.md'))).toBe(true);
  });
});

describe('foldBanner — LTS 条目 zh locale processing', () => {
  const folded = foldBanner(versionEntry, 'zh');

  it('title resolves to title_zh', () => {
    expect(folded.title).toBe(VERSION_TITLE_ZH);
  });

  it('buttons resolve to buttons_zh (立即查看)', () => {
    expect(folded.buttons).toHaveLength(1);
    expect(folded.buttons[0].text).toBe('立即查看');
  });

  it('link falls back to first button href (download lts)', () => {
    expect(folded.link).toBe('/zh/download/?version=lts');
  });

  it('target is _blank (button blank: true)', () => {
    expect(folded.target).toBe('_blank');
  });

  it('isLightBg is true (bg_theme is light → dark text on light bg)', () => {
    expect(folded.isLightBg).toBe(true);
  });

  it('bg.laptop falls back to default (banner-605.png)', () => {
    expect(folded.bg?.laptop).toBe(banner605);
  });

  it('bg.pad_v is the mobile image (bg_mb mapped to pad_v)', () => {
    expect(folded.bg?.pad_v).toBe(banner605Mo);
  });

  it('bg.phone is the mobile image (bg_mb mapped to phone)', () => {
    expect(folded.bg?.phone).toBe(banner605Mo);
  });

  it('bg.pad_h falls back to default (no pad_h defined)', () => {
    expect(folded.bg?.pad_h).toBe(folded.bg?.default);
  });

  it('bgDark is null (no dark images)', () => {
    expect(folded.bgDark).toBeNull();
  });

  it('subtitle is empty string (no subtitle_zh)', () => {
    expect(folded.subtitle).toBe('');
  });

  it('desc is empty array (no desc_zh)', () => {
    expect(folded.desc).toEqual([]);
  });

  it('className is banner-version', () => {
    expect(folded.className).toBe('banner-version');
  });
});

describe('foldBanner — LTS 条目 en locale processing', () => {
  const folded = foldBanner(versionEntry, 'en');

  it('title resolves to title_en', () => {
    expect(folded.title).toBe(VERSION_TITLE_EN);
  });

  it('buttons resolve to buttons_en (Learn More)', () => {
    expect(folded.buttons).toHaveLength(1);
    expect(folded.buttons[0].text).toBe('Learn More');
  });

  it('link falls back to first button href (download lts)', () => {
    expect(folded.link).toBe('/en/download/?version=lts');
  });

  it('target is _blank (button blank: true)', () => {
    expect(folded.target).toBe('_blank');
  });

  it('isLightBg is true (shared bg_theme)', () => {
    expect(folded.isLightBg).toBe(true);
  });

  it('bg.laptop falls back to default (shared across locales)', () => {
    expect(folded.bg?.laptop).toBe(banner605);
  });

  it('bg.phone is the mobile image (shared across locales)', () => {
    expect(folded.bg?.phone).toBe(banner605Mo);
  });
});

describe('home-banner 数据 — LTS 条目 locale filtering verification', () => {
  const filterByLang = (lang: string) =>
    entries.filter((item: any) => {
      if (!item.locale) return true;
      return item.locale.split(',').map((s: string) => s.trim()).includes(lang);
    });

  it('LTS entry is visible for zh locale', () => {
    expect(filterByLang('zh').some((e: any) => e.title_zh === VERSION_TITLE_ZH)).toBe(true);
  });

  it('LTS entry is visible for en locale', () => {
    expect(filterByLang('en').some((e: any) => e.title_en === VERSION_TITLE_EN)).toBe(true);
  });

  it('RC3 entry is not visible for zh locale', () => {
    expect(filterByLang('zh').some((e: any) => e.title_zh === RC3_TITLE_ZH)).toBe(false);
  });

  it('RC3 entry is not visible for en locale', () => {
    expect(filterByLang('en').some((e: any) => e.title_zh === RC3_TITLE_ZH)).toBe(false);
  });
});
