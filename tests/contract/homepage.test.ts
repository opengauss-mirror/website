import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, inject, it } from 'vitest';
import { CONTRACT_BASE_URL_KEY } from '../helpers/contract-global-setup';

/**
 * 首页契约用例（contract 层）：对构建产物做断言，零浏览器。
 *
 * 产物由 `pnpm build` 生成、经本层 globalSetup 起的静态服务托管，用例以
 * fetch 取产物 HTML 断言。守护两条产物面事实：
 *
 * 1. **TDK 注入接线**：首页的 `<title>` 与描述、关键词 meta 是构建时从
 *    `.geo/tdks/{zh,en}/index.json` 注入的。配置改了而产物没跟上（注入
 *    链路坏了、或改配置忘了触发构建），只有产物层能发现——线上靠这段
 *    文本做搜索展示，两个文本源逐字一致是这条链路的底线。
 * 2. **站内链接可达**：首页产物里出现的每一条站内链接，指向的页面/文件
 *    都真实存在于产物中。链接的数据源（导航配置、页脚与楼层内容）改了
 *    而目标页面没落地、或路由改名没有同步链接，会在这里先红，而不是
 *    上线后由用户点到 404。
 *
 * 期望值的独立真源：TDK 文本取自 `.geo/tdks/` 配置文件（数据源本身），
 * 不是从产物反推的。
 */

/** 仓库根目录（tests/ 的上一级） */
const ROOT = fileURLToPath(new URL('../..', import.meta.url));

/** 两个语言的首页路径 */
const HOME_PATHS = { zh: '/zh/', en: '/en/' } as const;

/** 首页 TDK 配置（构建时注入产物的数据源） */
function tdkOf(locale: 'zh' | 'en'): { title: string; description: string; keywords: string } {
  const { title, description, keywords } = JSON.parse(
    readFileSync(join(ROOT, `.geo/tdks/${locale}/index.json`), 'utf8')
  );
  return { title, description, keywords };
}

/** 取某页产物 HTML；产物缺失或不可达时断言失败并给出先跑构建的指引 */
async function fetchPage(path: string): Promise<string> {
  const response = await fetch(`${inject(CONTRACT_BASE_URL_KEY)}${path}`);

  expect(response.status, `${path} 产物缺失或不可达（先跑一次 pnpm build）`).toBe(200);
  return response.text();
}

/** 从产物 HTML 里取 `<title>` 文本 */
function pageTitle(html: string): string {
  return /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
}

/** 从产物 HTML 里取指定 meta 的 content（找不到时返回空串，断言随即红） */
function metaContent(html: string, name: string): string {
  return new RegExp(
    `<meta\\b[^>]*name="${name}"[^>]*content="([^"]*)"`,
    's'
  ).exec(html)?.[1] ?? '';
}

/** 抽产物 HTML 里全部站内链接路径（`/` 开头且非 `//` 协议相对，去锚点与查询参数，去重排序） */
function collectInternalHrefs(html: string): string[] {
  const hrefs = [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)]
    .map((matched) => matched[1])
    // 站内链接：以 / 开头；`//host/...` 是协议相对外链，不算
    .filter((href) => href.startsWith('/') && !href.startsWith('//'))
    .map((href) => href.split('#')[0].split('?')[0])
    .filter(Boolean);

  return [...new Set(hrefs)].sort();
}

describe('首页产物 TDK 落地（配置 → 产物接线）', () => {
  it.each([['zh'], ['en']] as const)('%s 首页的标题、描述与关键词和 TDK 配置逐字一致', async (locale) => {
    const html = await fetchPage(HOME_PATHS[locale]);
    const tdk = tdkOf(locale);

    expect(pageTitle(html), `${locale} 首页 <title> 应与 .geo/tdks/${locale}/index.json 一致`).toBe(tdk.title);
    expect(
      metaContent(html, 'description'),
      `${locale} 首页描述 meta 应与配置一致（搜索展示靠这段文本）`
    ).toBe(tdk.description);
    expect(metaContent(html, 'keywords'), `${locale} 首页关键词 meta 应与配置一致`).toBe(tdk.keywords);
  });
});

describe('首页站内链接产物可达（上线前 404 拦截）', () => {
  it.each([['zh'], ['en']] as const)('%s 首页全部站内链接在产物中逐条可达', async (locale) => {
    const base = inject(CONTRACT_BASE_URL_KEY);
    const html = await fetchPage(HOME_PATHS[locale]);
    const paths = collectInternalHrefs(html);

    // 链接一条都没抽到说明抽链规则失效了，先钉住这一点，防止后面的循环空转
    expect(paths.length, '首页产物里应能抽到站内链接（抽链规则失效会让可达断言空跑）').toBeGreaterThan(0);

    const broken: string[] = [];
    for (const path of paths) {
      // href 取产物原样（URL 编码形），不再二次编码——二次编码会把 %20 变成 %2520，
      // 制造不存在的假 404；裸空格与非 ASCII 字符交给 fetch 按 URL 规则自动编码。
      const response = await fetch(`${base}${path}`);
      if (response.status !== 200) broken.push(`${path} → ${response.status}`);
    }

    expect(broken, '首页站内链接指向的页面/文件必须真实存在于产物中').toEqual([]);
  });
});
