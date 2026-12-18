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

import type { PageData, UserConfig } from 'vitepress';
import vueI18n from '@intlify/unplugin-vue-i18n/vite';
import { existsSync, readFileSync, statSync } from 'node:fs';
import process from 'node:process';
import { dirname, join } from 'node:path';
import hljs from 'highlight.js';
import { fileURLToPath } from 'node:url';
import { OPlusLastmodChangefreqVitePlugin, readLastmodDump } from '@opendesign-plus/vite-plugins';
import generateLLMsFull from '@opendesign-plus/geo-scripts/generate-llms-full';
import matter from 'gray-matter';
import generateSEOManifest, { ARTICLE_SECTION_TITLES, type ArticleSection } from './scripts/generate-tdk-schema-for-articles';
import { sanitizeMarkdownPlugin } from './scripts/sanitize-md';
import { PRIORITY_MAP, DEFAULT_PRIORITY, normalizeSitemapUrl } from './sitemap-priority';
import { getEmptyPracticeExcludes } from './scripts/filter-empty-practice';

const __dirname = dirname(fileURLToPath(import.meta.url));
const geoDir = join(__dirname, '../../.geo')
const srcDir = join(__dirname, '..')

function readJson(filePath: string) {
  // 1. 防御：先检查文件大小，超过 5MB 拒绝执行，防止大文件攻击
  const stats = statSync(filePath);
  if (stats.size > 5 * 1024 * 1024) {
    throw new Error('File too large, potential DoS risk.');
  }

  // 2. 读取并解析
  const content = readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

const excludes = process.argv
  .filter(arg => arg.startsWith('--exclude='))
  .flatMap(arg => {
    const val = arg.split('=')[1];
    if (val.includes(',')) {
      return val.split(',').map(v => v.trim());
    }
    return val;
  });

const emptyPracticeExcludes = getEmptyPracticeExcludes(join(__dirname, '../'));

/**
 * 设置JSON-LD
 */
const setJSONLD = async (pageData: PageData, pagePath: string) => {
  if (pageData.params?.sig) {
    const sigName = pageData.params.sig;
    pageData.title = `${sigName} | ${pageData.params.lang === 'zh' ? 'SIG中心' : 'SIG Center'}`;
    pageData.description = pageData.params.description;
    pageData.frontmatter.titleContent = sigName;
    return;
  }
  const jsonFile = join(geoDir, 'jsonld', pagePath, 'index.json');
  if (!existsSync(jsonFile)) {
    return;
  }
  let content = readFileSync(jsonFile, 'utf-8');
  if (content) {
    (pageData.frontmatter.head ??= []).push([
      'script',
      { type: 'application/ld+json' },
      content
    ]);
  }
};

const setTdk = (pageData: PageData, pagePath: string) => {
  const jsonFile = join(geoDir, 'tdks', pagePath, 'index.json');
  const tdkInfo = existsSync(jsonFile) ? readJson(jsonFile) : null;
  const isZh = pagePath.startsWith('zh');

  if (pagePath === 'zh' || pagePath === 'en') {
    // 首页 title 为固定值（站点名 | 数据库定位），不再经模板拼接站点名
    pageData.titleTemplate = false;
  } else {
    pageData.titleTemplate = `:title | ${isZh ? 'openGauss社区' : 'openGauss Community'}`;
  }
  if (!tdkInfo) {
    const frontmatter = pageData.frontmatter;
    const description = frontmatter?.summary || frontmatter?.Summary;
    if (!pageData.description && description) {
      pageData.description = description;
    }
    // 未被归档覆盖的文章详情页：title 补齐栏目段，成稿为「页面主题 | 模块 | 站点名」
    const sectionMatch = pagePath.match(/^(?:zh|en)\/(news|events|user-practice|blogs)\//);
    if (sectionMatch && pageData.title) {
      const lang = isZh ? 'zh' : 'en';
      pageData.title = `${pageData.title} | ${ARTICLE_SECTION_TITLES[lang][sectionMatch[1] as ArticleSection]}`;
    }
    return;
  }
  const { title, description, keywords } = tdkInfo;
  description && (pageData.description = description);
  if (title) {
    pageData.title = title;
  }
  if (keywords) {
    pageData.frontmatter.head ??= [];
    pageData.frontmatter.head.push(['meta', { name: 'keywords', content: keywords }]);
  }
}

/**
 * 读取博客 md 文件 frontmatter 中的 date 字段，返回毫秒时间戳；取不到或无法解析时返回 null。
 * @param mdRelPath 相对于 srcDir（app/）的 md 路径，如 `zh/blogs/xxx.md`
 */
function getBlogFrontmatterLastmod(mdRelPath: string): number | null {
  const absPath = join(srcDir, mdRelPath);
  if (!existsSync(absPath)) return null;
  try {
    const { data } = matter(readFileSync(absPath, 'utf-8'));
    const raw = data?.date;
    if (!raw) return null;
    const ts = raw instanceof Date ? raw.getTime() : Date.parse(String(raw));
    return Number.isNaN(ts) ? null : ts;
  } catch {
    return null;
  }
}

/** 需要用正文首段兜底 description 的文章类型（news / blogs / user-practice，双语） */
const articleDescPattern = /^(?:zh|en)\/(?:news|blogs|user-practice)\//;

/**
 * 从 markdown 正文中提取第一段纯文本，用于 summary 缺失时兜底填充 description。
 * 会跳过 frontmatter、标题、代码块、分割线、纯图片/HTML 块，并清理行内 markdown 语法。
 */
function extractFirstParagraph(markdown: string): string {
  const body = markdown.replace(/^\uFEFF?(---|\+\+\+)[^\n]*\n[\s\S]*?\n\1[^\n]*?\n/, '');
  const lines = body.split(/\r?\n/);
  const buffer: string[] = [];
  let inFence = false;

  for (const raw of lines) {
    let line = raw.trim();
    if (/^(```|~~~)/.test(line)) {
      inFence = !inFence;
      if (buffer.length) break;
      continue;
    }
    if (inFence) continue;
    if (!line) {
      if (buffer.length) break;
      continue;
    }
    if (/^#{1,6}\s/.test(line)) continue;
    if (/^<!--/.test(line)) continue;
    if (/^<\/?[a-zA-Z][^>]*\/?>$/.test(line)) continue;
    if (/^(!?\[[^\]]*\]\([^)]*\))\s*$/.test(line)) continue;
    if (/^([-*_]\s*){3,}$/.test(line)) continue;
    line = line.replace(/^(?:>\s?)+/, '');
    if (!line) continue;
    buffer.push(line);
  }

  return buffer
    .join(' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`{1,3}([^`]*)`{1,3}/g, '$1')
    .replace(/==([^=]*)==/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[(（【]\s*[)）】]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** description 兜底截取的最大长度 */
const ARTICLE_DESC_MAX_LEN = 200;

/**
 * 当 news / blogs / user-practice 页面的 summary 取不到值（description 为空）时，
 * 读取对应 md 文件正文，截取第一段作为 description。
 */
function fillArticleDescriptionFromContent(pageData: PageData) {
  if (pageData.description) return;
  const relPath = pageData.filePath.replace(/\\/g, '/');
  if (!articleDescPattern.test(relPath) || !relPath.endsWith('.md')) return;
  const absPath = join(srcDir, relPath);
  if (!existsSync(absPath)) return;
  const firstParagraph = extractFirstParagraph(readFileSync(absPath, 'utf-8'));
  if (!firstParagraph) return;
  pageData.description =
    firstParagraph.length > ARTICLE_DESC_MAX_LEN
      ? firstParagraph.slice(0, ARTICLE_DESC_MAX_LEN).trim()
      : firstParagraph;
}

const config: UserConfig = {
  sitemap: {
    hostname: 'https://opengauss.org',
    transformItems(items) {
      const records = readLastmodDump(join(geoDir, 'lastmod-changefreq-dump'));
      const now = Date.now();
      for (const item of items) {
        const key = item.url.endsWith('.html') ? item.url.replace('.html', '.md') : (item.url.endsWith('/') ? `${item.url}index.md` : `${item.url}/index.md`);
        const generatedItem = records?.get(key.replace(/^\//, ''));
        if (generatedItem) {
          Object.assign(item, generatedItem);
        }

        if (/^\/?(?:zh|en)\/blogs\//.test(item.url)) {
          // 博客文章页：lastmod 取 md frontmatter 的 date，取不到则用当前时间
          item.lastmod = getBlogFrontmatterLastmod(key.replace(/^\//, '')) ?? now;
        } else {
          // 其他页面：lastmod 取不到用当前时间；changefreq 取不到或为 never 用 weekly
          if (!item.lastmod) item.lastmod = now;
          if (!item.changefreq || item.changefreq === 'never') item.changefreq = 'weekly';
        }
        const normalizedUrl = normalizeSitemapUrl(item.url);
        let matched = false;
        for (const [pattern, prio] of PRIORITY_MAP) {
          if (pattern.test(normalizedUrl)) {
            item.priority = prio;
            matched = true;
            break;
          }
        }
        if (!matched) {
          item.priority = DEFAULT_PRIORITY;
        }
      }
      return items;
    },
  },
  lastUpdated: true,
  srcExclude: ['en/user-practice/**/*', ...excludes, ...emptyPracticeExcludes],
  base: '/',
  head: [
    [
      'link',
      {
        rel: 'icon',
        href: '/favicon.ico',
      },
    ],
    [
      'meta',
      {
        name: 'viewport',
        content: 'width=device-width,initial-scale=1,user-scalable=no',
      },
    ],
    [
      'meta',
      {
        name: 'keywords',
        content: 'openGauss,开源数据库,openGauss社区官网,开源社区',
      },
    ],
    [
      'script',
      {
        src: '/check-dark-mode-v2.js',
      },
    ],
  ],
  appearance: false, // enable dynamic scripts for dark mode
  titleTemplate: false, //  vitepress supports pageTitileTemplate since 1.0.0
  async transformPageData(pageData) {
    let pagePath: string;
    if (pageData.filePath.endsWith('index.md')) {
      pagePath = encodeURI(pageData.filePath.slice(0, -9));
    } else {
      pagePath = encodeURI(pageData.filePath.slice(0, -3));
    }

    const isArticle = generateSEOManifest(pageData);
    if (!isArticle) {
      setTdk(pageData, pagePath);
      setJSONLD(pageData, pagePath);
    }
    fillArticleDescriptionFromContent(pageData);
  },
  async transformHead({ pageData }) {
    if (pageData.params?.sig) {
      const sigName = pageData.params.sig;
      const lang = pageData.params.lang;
      // 以对象 + JSON.stringify 构建，避免手工插值导致的转义/语法问题
      const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://opengauss.org',
            'name': lang === 'zh' ? 'openGauss社区' : 'openGauss Community',
            'url': 'https://opengauss.org',
            'logo': 'https://opengauss.org/category/brand/view/logo1.svg',
            'sameAs': ['https://atomgit.com/opengauss'],
          },
          {
            '@type': 'Organization',
            '@id': `https://atomgit.com/opengauss/tc/tree/master/sigs/${sigName}`,
            'name': sigName,
            'url': `https://atomgit.com/opengauss/tc/tree/master/sigs/${sigName}`,
            'parentOrganization': { '@id': 'https://opengauss.org' },
            'description': pageData.params.description,
            'member': pageData.params.memberJsonLd ?? [],
          },
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `https://opengauss.org/${lang}/` },
              { '@type': 'ListItem', 'position': 2, 'name': 'SIG Center', 'item': `https://opengauss.org/${lang}/sig/sig-list/` },
              { '@type': 'ListItem', 'position': 3, 'name': sigName, 'item': `https://opengauss.org/${lang}/sig/${sigName}` },
            ],
          },
        ],
      };
      return [
        ['script', { type: 'application/ld+json' }, JSON.stringify(jsonLd)],
      ];
    }
  },
  locales: {
    root: {
      label: '中文',
      lang: 'zh',
      title: 'openGauss',
      description: 'openGauss是一个高性能、高安全、高可用、高智能的企业级开源关系数据库。openGauss也是一个鼓励社区贡献和协作的开源数据库平台。',
    },
    zh: {
      label: '中文',
      lang: 'zh',
      title: 'openGauss',
      description: 'openGauss是一个高性能、高安全、高可用、高智能的企业级开源关系数据库。openGauss也是一个鼓励社区贡献和协作的开源数据库平台。',
    },
    en: {
      label: 'English',
      lang: 'en',
      title: 'openGauss',
      description:
        'openGauss is an enterprise-grade open source relational database with high-performance, high-security, high-reliability. openGauss is also an open source database platform that encourages community contribution and collaboration.',
    },
  },
  markdown: {
    highlight: (code: string, lang: string) => {
      try {
        return `<pre class="hljs"><code v-pre>${
          lang && hljs.getLanguage(lang)
            ? hljs.highlight(code, {
                language: lang === 'shell' ? 'bash' : lang,
              }).value
            : hljs.highlightAuto(code).value
        }</code></pre>`;
      } catch {
        return `<pre class="hljs"><code v-pre>${code}</code></pre>`;
      }
    },
    config(md) {
      md.set({
        linkify: false,
      });
      md.use(sanitizeMarkdownPlugin, {
        scope: /^(?:zh|en)[/\\](?:news|blogs)[/\\][^/\\]+[/\\].*\.md$/,
      });
      // 文章页（blog / news / events）标题层级规范化：
      // 文章标题已由 AppMdHead 或 LayoutEventDetail 以 <h1> 渲染，正文标题整体下移一级（最高 h2），
      // 并逐级填补跳级（如 h2 -> h4 降为 h2 -> h3），保证页面仅一个 h1 且层级连续
      md.core.ruler.after(
        'block',
        'normalize-article-headings',
        (state: {
          env?: { frontmatter?: { category?: string; title?: string }; relativePath?: string } & Record<string, unknown>;
          tokens: Array<{ type: string; tag: string }>;
        }) => {
          const frontmatter = state.env?.frontmatter ?? {};
          const relativePath = state.env?.relativePath ?? '';
          const isArticle =
            frontmatter.category === 'blog' || frontmatter.category === 'news' || frontmatter.category === 'events' || /^(?:[a-z]{2}\/)(?:blogs|news|events)\//.test(relativePath);
          if (!isArticle) {
            return;
          }
          // 仅当布局会渲染标题 h1（blog / news / events 布局 + 非空 frontmatter.title）时，才将正文整体下移一级
          const titleRendered =
            (frontmatter.category === 'blog' || frontmatter.category === 'news' || frontmatter.category === 'events') &&
            typeof frontmatter.title === 'string' &&
            frontmatter.title.trim() !== '';
          let prev = titleRendered ? 1 : 0;
          for (let i = 0; i < state.tokens.length; i++) {
            const token = state.tokens[i];
            if (token.type !== 'heading_open' || !/^h[1-6]$/.test(token.tag)) {
              continue;
            }
            let level = Number(token.tag.slice(1));
            if (titleRendered) {
              level = Math.min(6, level + 1);
            }
            if (prev > 0) {
              if (level === 1) {
                level = 2;
              }
              if (level > prev + 1) {
                level = prev + 1;
              }
            }
            prev = level;
            const tag = `h${level}`;
            token.tag = tag;
            const close = state.tokens[i + 1]?.type === 'inline' ? state.tokens[i + 2] : state.tokens[i + 1];
            if (close?.type === 'heading_close') {
              close.tag = tag;
            }
          }
        }
      );
    },
  },
  ignoreDeadLinks: true,
  vite: {
    resolve: {
      alias: {
        '#content': join(__dirname, '../../.content'),
      },
    },
    plugins: [
      OPlusLastmodChangefreqVitePlugin({
        rootDir: join(__dirname, '../'),
        pageEntryPattern: ['zh/**/*.md', 'en/**/*.md'],
        outputFile: join(geoDir, 'lastmod-changefreq-dump'),
        // 内容层（权重机制，vite-plugins rc.5+）：.content 数据归档与 i18n 词条驱动 lastmod；
        // 入口 md 自身恒计入；views/src 组件等结构层依赖仅进 deps 全集供变更影响分析
        contentGlobs: ['**/.content/**', '**/i18n/**'],
        ignoreDeps: [
          '**/opendesign/**/*',
          '**/{src,src-new}/{api,components,layouts,assets,shared,stores}/**/*',
          '**/src-new/{header,footer}/**/*',
          '**/*.{jpg,jpeg,png,webp,svg,gif,css,scss}',
          '**/{utils,util}.{ts,js}'
        ]
      }),
      // https://github.com/intlify/vue-i18n/issues/1569
      vueI18n({
        ssr: process.env.NODE_ENV === 'production',
        runtimeOnly: false
      })
    ],
  },
  async buildEnd() {
    await generateLLMsFull({
      prefix: `# openGauss官方网站 | openGauss主页 | openGauss社区官网

> openGauss是一个高性能、高安全、高可用、高智能的企业级开源关系数据库。openGauss也是一个鼓励社区贡献和协作的开源数据库平台。
 `,
      site: 'https://opengauss.org',
      exclude: [/(zh|en)\/(blogs|news|cookies|legal|events|cookies|search|privacy|data-sharing-with-third-parties|personal-data-collection-overview)/],
      removeClass: ['feedback', 'feedback-md'],
      htmlDir: join(__dirname, 'dist'),
      output: join(__dirname, 'dist/llms-full.txt')
    });
  },
};
export default config;
