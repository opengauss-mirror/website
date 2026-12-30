import { expect, describe, it } from 'vitest';
import { existsSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

import homeBannerData from '~@/data/home-banner';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../../');

const entries = homeBannerData as any[];

// 国庆节 banner（commit 7362c33 新增，已移除）使用 text_image_zh 内联文字图，
// 无 title/btn/href，仅以图片路径 ./images/banner/20261001/ 标识。
// 轮播数据迁移为 TS 模块（src-new/data/home-banner）后，图片字段值为构建期资源 URL，
// 仍可用 20261001 文件名标识做残留检查。
const NATIONAL_DAY_MARKER = '20261001';
// 图片字段有两种形态：普通字符串，或按断点分组的对象（{ default, pad_h, pad_v, phone, ... }），
// 统一摊平成字符串数组再匹配，避免断点对象形态漏检
const imageValues = (v: any): string[] => {
  if (typeof v === 'string') return [v];
  if (v && typeof v === 'object') return Object.values(v).filter((x: any): x is string => typeof x === 'string');
  return [];
};
const IMG_FIELDS = ['bg', 'bg_dark', 'text_image_zh', 'text_image_pad_zh', 'text_image_mb_zh'];
const bgValues = (e: any) => ['bg', 'bg_dark'].flatMap((f) => imageValues(e[f]));
const nationalDayEntry = entries.find((e: any) =>
  IMG_FIELDS.flatMap((f) => imageValues(e[f])).some((v) => v.includes(NATIONAL_DAY_MARKER))
);

describe('home-banner 数据 — 国庆节 banner 已移除', () => {
  it('列表中不存在引用 20261001 路径的条目', () => {
    expect(nationalDayEntry).toBeUndefined();
  });

  it('没有任何字段的值包含 20261001 标识（含断点对象形态的图片字段）', () => {
    const offenders = entries.flatMap((e: any, i: number) =>
      Object.entries(e).flatMap(([k, v]) =>
        imageValues(v)
          .filter((s) => s.includes(NATIONAL_DAY_MARKER))
          .map((s) => `entries[${i}].${k}=${s}`)
      )
    );
    expect(offenders).toEqual([]);
  });

  it('bg / bg_dark 图映射无 20261001 引用', () => {
    const users = entries.filter((e: any) => bgValues(e).some((v: string) => v.includes(NATIONAL_DAY_MARKER)));
    expect(users.length).toBe(0);
  });

  it('text_image_zh 字段无 20261001 引用（字符串与断点对象两种形态都查）', () => {
    const users = entries.filter((e: any) => imageValues(e.text_image_zh).some((v) => v.includes(NATIONAL_DAY_MARKER)));
    expect(users.length).toBe(0);
  });
});

describe('home-banner 图片 — 20261001 图片目录已删除', () => {
  const dir = resolve(rootDir, '.content/home/images/banner/20261001');

  it('20261001 目录不存在', () => {
    expect(existsSync(dir)).toBe(false);
  });

  it('.content 遗留 banner 子目录中无 20261001 目录残留', () => {
    const bannerDir = resolve(rootDir, '.content/home/images/banner');
    const subdirs = readdirSync(bannerDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    expect(subdirs).not.toContain(NATIONAL_DAY_MARKER);
  });

  it('迁移后的 home-banners 资源目录中无 20261001 残留', () => {
    const assetDir = resolve(rootDir, 'app/.vitepress/src-new/assets/category/home-banners');
    const names = readdirSync(assetDir);
    expect(names.some((n) => n.includes(NATIONAL_DAY_MARKER))).toBe(false);
  });
});

describe('home-banner 数据 — 移除国庆 banner 后其余条目完整', () => {
  it('banner 列表仍非空', () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  it('7.0.0-LTS 版本 banner 仍在列表中', () => {
    const lts = entries.find((e: any) => e.title_zh === 'openGauss 7.0.0-LTS 版本正式发布');
    expect(lts).toBeDefined();
  });

  it('AI coding banner 仍在列表中', () => {
    const aiCoding = entries.find(
      (e: any) => e.title_zh === '《openGauss社区生成式AI工具使用与开源贡献策略》正式发布'
    );
    expect(aiCoding).toBeDefined();
  });

  it('2026 峰会 banner 仍在列表中', () => {
    const summit = entries.find(
      (e: any) => typeof e.alt_zh === 'string' && e.alt_zh.includes('openGauss Summit 2026')
    );
    expect(summit).toBeDefined();
  });

  it('开源实习 banner 仍在列表中', () => {
    const internship = entries.find((e: any) => e.title_zh === '欢迎参加 openGauss 开源实习');
    expect(internship).toBeDefined();
  });
});
