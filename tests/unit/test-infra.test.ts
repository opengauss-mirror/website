/*
 * 测试基建守卫：把「测试还能不能跑起来」这件事能用代码断言的部分钉成随
 * `pnpm test:unit` 常跑的用例。改测试跑法（命令值、目录、文档引用）时，
 * 这里与 AGENTS.md 第 5 节、.agents/skills/testing/SKILL.md 三处同步改。
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../');
const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf-8'));

/** 递归统计目录下指定扩展名的文件数。 */
function countFiles(dir: string, ext: string): number {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = resolve(dir, name);
    if (statSync(p).isDirectory()) n += countFiles(p, ext);
    else if (name.endsWith(ext)) n += 1;
  }
  return n;
}

describe('测试基建守卫', () => {
  it('三条测试命令在场且值未被改动', () => {
    // 值是历史约定（裸 vitest 的 watch 行为、e2e 串联 show-report），
    // 改这里会连带改变使用习惯，若确要改请同步更新 AGENTS.md 第 5 节。
    expect(pkg.scripts['test:unit'], 'test:unit 命令丢失或被改').toBe('vitest');
    expect(pkg.scripts['test:cov'], 'test:cov 命令丢失或被改').toBe('vitest --coverage');
    expect(pkg.scripts['test:e2e'], 'test:e2e 命令丢失或被改').toBe(
      'playwright test && playwright show-report'
    );
  });

  it('配置声明的测试环境依赖在 devDependencies', () => {
    const vitestConfig = readFileSync(resolve(rootDir, 'vitest.config.ts'), 'utf-8');
    if (/environment:\s*['"]jsdom['"]/.test(vitestConfig)) {
      expect(
        pkg.devDependencies.jsdom,
        'vitest.config.ts 声明了 jsdom 环境，devDependencies 里必须有 jsdom（否则装完依赖跑不起来）'
      ).toBeTruthy();
    }
    const pwConfig = readFileSync(resolve(rootDir, 'playwright.config.ts'), 'utf-8');
    if (pwConfig.includes('@playwright/test')) {
      expect(
        pkg.devDependencies['@playwright/test'],
        'playwright.config.ts 依赖 @playwright/test，devDependencies 里必须在场'
      ).toBeTruthy();
    }
  });

  it('AGENTS.md 引用的技能文件真实存在', () => {
    const agents = readFileSync(resolve(rootDir, 'AGENTS.md'), 'utf-8');
    const refs = [
      ...agents.matchAll(/\((\.agents\/skills\/[^)\s]+?\/SKILL\.md)\)/g),
    ].map((m) => m[1]);
    expect(
      refs.length,
      'AGENTS.md 应至少引用一个 .agents/skills/ 下的技能文件（当前一个都没匹配到）'
    ).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(existsSync(resolve(rootDir, ref)), `${ref} 被 AGENTS.md 引用但不存在`).toBe(
        true
      );
    }
  });

  it('contract 层配置在场：独立配置声明 node 环境与 globalSetup，命令先构建再跑', () => {
    // contract 层断言的是构建产物（app/.vitepress/dist），独立配置文件
    // 单独收集 tests/contract/**——与单测层（vitest.config.ts）互不牵连，
    // 裸 `vitest` / `vitest --coverage` 仍只跑单测，产物层必须显式跑
    // `pnpm test:contract`（内置先 pnpm build）。
    expect(
      pkg.scripts['test:contract'],
      'test:contract 命令丢失或被改（应先 pnpm build 再跑 vitest.contract.config.ts）'
    ).toBe('pnpm build && vitest run --config vitest.contract.config.ts');

    const contractConfig = readFileSync(resolve(rootDir, 'vitest.contract.config.ts'), 'utf-8');
    expect(contractConfig, 'contract 配置应声明 project 名为 contract').toMatch(
      /name:\s*['"]contract['"]/
    );
    expect(contractConfig, 'contract 配置应声明 node 环境（零浏览器）').toMatch(
      /environment:\s*['"]node['"]/
    );
    expect(contractConfig, 'contract 配置应声明 globalSetup（起静态服务托管构建产物）').toMatch(
      /globalSetup:/
    );
  });

  it('单测 / contract / e2e 三层用例文件各 ≥1（防整层被清空后静默通过）', () => {
    // 本仓分三条入口（vitest 单测 / vitest contract / playwright），任一层
    // 用例被删光时该层命令会报错退出（实测行为）；这条守卫是第二道保险，
    // 也防止 include/testDir 被改到对不上实际文件。
    // 排除守卫自身：本文件也在 tests/unit/ 下，计入会让下限永真
    expect(
      countFiles(resolve(rootDir, 'tests/unit'), '.test.ts') -
        (existsSync(resolve(rootDir, 'tests/unit/test-infra.test.ts')) ? 1 : 0),
      'tests/unit 下一个 *.test.ts 都不剩——单测层被清空'
    ).toBeGreaterThanOrEqual(1);
    expect(
      countFiles(resolve(rootDir, 'tests/contract'), '.test.ts'),
      'tests/contract 下一个 *.test.ts 都不剩——contract 层被清空'
    ).toBeGreaterThanOrEqual(1);
    expect(
      countFiles(resolve(rootDir, 'tests/e2e'), '.spec.ts'),
      'tests/e2e 下一个 *.spec.ts 都不剩——e2e 层被清空'
    ).toBeGreaterThanOrEqual(1);
  });
});
