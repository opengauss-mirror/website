import { expect, describe, it } from 'vitest';
import { existsSync, readFileSync, statSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../../');

const contentBridgePath = resolve(rootDir, 'app/.vitepress/src-new/data/events/content-bridge.ts');
const zhLoaderPath = resolve(rootDir, 'app/.vitepress/src-new/data/events/events-zh.data.ts');
const enLoaderPath = resolve(rootDir, 'app/.vitepress/src-new/data/events/events-en.data.ts');
const homeCalendarPath = resolve(rootDir, 'app/.vitepress/src-new/views/home/HomeCalendar.vue');
const theEventsPath = resolve(rootDir, 'app/.vitepress/src/views/events/TheEvents.vue');
const packageJsonPath = resolve(rootDir, 'package.json');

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

describe('活动列表数据源已归一为 events md（createContentLoader）', () => {
  it('旧源 app/.vitepress/src/data/events 目录已删除', () => {
    expect(existsSync(resolve(rootDir, 'app/.vitepress/src/data/events'))).toBe(false);
  });

  it('.content/activity 目录已删除', () => {
    expect(existsSync(resolve(rootDir, '.content/activity'))).toBe(false);
  });

  it('zh.ts 文件不存在', () => {
    expect(existsSync(resolve(rootDir, 'app/.vitepress/src-new/data/events/zh.ts'))).toBe(false);
  });

  it('readEventsFrontmatter.js 脚本不存在', () => {
    expect(existsSync(resolve(rootDir, 'scripts/readEventsFrontmatter.js'))).toBe(false);
  });
});

describe('package.json predev/prebuild 移除验证', () => {
  const packageJson = readJson(packageJsonPath);

  it('package.json 中无 predev 脚本', () => {
    expect(packageJson.scripts).not.toHaveProperty('predev');
  });

  it('package.json 中无 prebuild 脚本', () => {
    expect(packageJson.scripts).not.toHaveProperty('prebuild');
  });

  it('package.json 仍保留 dev 脚本', () => {
    expect(packageJson.scripts).toHaveProperty('dev');
  });

  it('package.json 仍保留 build 脚本', () => {
    expect(packageJson.scripts).toHaveProperty('build');
  });
});

describe('loader / bridge 接线正确', () => {
  it('events-zh.data.ts 用 createContentLoader 读取 zh/events md', () => {
    const content = readFileSync(zhLoaderPath, 'utf-8');
    expect(content).toContain('createContentLoader');
    expect(content).toContain("'zh/events/**/*.md'");
  });

  it('events-en.data.ts 用 createContentLoader 读取 en/events md', () => {
    const content = readFileSync(enLoaderPath, 'utf-8');
    expect(content).toContain('createContentLoader');
    expect(content).toContain("'en/events/**/*.md'");
  });

  it('content-bridge.ts 从 loader 取数，不再依赖 #content/activity', () => {
    const content = readFileSync(contentBridgePath, 'utf-8');
    expect(content).toContain("from './events-zh.data'");
    expect(content).toContain("from './events-en.data'");
    expect(content).not.toContain('#content/activity');
  });

  it('content-bridge.ts 导出 listData（zh / en 均来自 loader 数据）', () => {
    const content = readFileSync(contentBridgePath, 'utf-8');
    expect(content).toContain('export const listData');
    expect(content).toContain('zh: toListItems(zhEventRecords)');
    expect(content).toContain('en: toListItems(enEventRecords)');
  });

  it('首页日历与活动列表页共用 bridge 的 listData，不再引用旧 src/data/events', () => {
    const homeCalendar = readFileSync(homeCalendarPath, 'utf-8');
    const theEvents = readFileSync(theEventsPath, 'utf-8');
    expect(homeCalendar).toContain('~@/data/events/content-bridge');
    expect(homeCalendar).not.toContain("'@/data/events'");
    expect(theEvents).toContain('~@/data/events/content-bridge');
    expect(theEvents).not.toContain("'@/data/events'");
  });
});
