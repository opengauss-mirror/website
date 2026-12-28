import { expect, describe, it } from 'vitest';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '../../../');
const appHeaderPath = resolve(rootDir, 'app/.vitepress/src-new/components/header/AppHeader.vue');
const bootstrapScriptPath = resolve(rootDir, 'app/.vitepress/public/check-dark-mode-v2.js');
const configPath = resolve(rootDir, 'app/.vitepress/config.ts');

function readFile(filePath: string) {
  return readFileSync(filePath, 'utf-8');
}

// 背景：SSG 构建期取不到真实视口（useScreen 宽度写死 1440 桌面档），产物恒定预渲染桌面 header。
// 防闪做法是「CSS 门控 + 首帧占位横条」：窄屏首帧藏掉预渲染的桌面 header，hydration 后由 v-if
// 换上 OHeaderMobile。这几条用例钉住门控的四个必备条件，任一条被改动都会在合并前红。
describe('AppHeader 首帧防闪 — 窄屏隐藏预渲染的桌面 header', () => {
  const content = readFile(appHeaderPath);

  it('桌面分支带 header-desktop 钩子类（CSS 门控的寻址点，库自带 .header 两个分支同名，区分不了）', () => {
    expect(content).toMatch(/<OHeader\b[^>]*\bclass="header-desktop"/);
  });

  it('移动端分支不带 header-desktop（门控不会把 OHeaderMobile 一起藏掉）', () => {
    const mobileTag = /<OHeaderMobile\b[^>]*>/.exec(content)?.[0];
    expect(mobileTag, '模板里应能找到 OHeaderMobile 开标签').toBeTruthy();
    expect(mobileTag).not.toContain('header-desktop');
  });

  it('隐藏门控用 respond(\'<=pad_v\') 而非写死数值（与 useScreen.lePadV 的 840 同源）', () => {
    expect(content).toMatch(/html\.js\s+\.header-desktop\s*\{[\s\S]{0,120}@include\s+respond\('<=pad_v'\)\s*\{\s*display:\s*none/);
  });

  it('整套门控挂在 html.js 下（无 JS 访客退回直接显示预渲染桌面 header，导航链接不被隐藏）', () => {
    expect(content).toMatch(/html\.js\s+\.header-desktop/);
    expect(content).toMatch(/html\.js\s+\.header-ssr-shell/);
  });

  it('桌面 header 仍走预渲染：未用 ClientOnly 包 header（包了 HTML 里就没有 header，语义与 SEO 受损）', () => {
    expect(content).not.toMatch(/<ClientOnly/);
  });
});

describe('AppHeader 首帧防闪 — 占位横条只在 hydration 前存在', () => {
  const content = readFile(appHeaderPath);

  it('占位横条由 v-if="!hydrated" 渲染，且标记为 aria-hidden（不参与语义）', () => {
    expect(content).toMatch(/<div\s+v-if="!hydrated"\s+class="header-ssr-shell"\s+aria-hidden="true"/);
  });

  it('hydrated 初值 false（客户端首帧与产物一致，不产生 hydration mismatch），onMounted 内置真', () => {
    expect(content).toMatch(/const\s+hydrated\s*=\s*ref\(false\)/);
    expect(content).toMatch(/onMounted\(\s*\(\)\s*=>\s*\{\s*hydrated\.value\s*=\s*true/);
  });

  it('占位横条内不含 a / nav / data-cms（不引入第二份导航，内链统计与 CMS 标记不被污染）', () => {
    const shellInner = /<div[^>]*header-ssr-shell[^>]*>([\s\S]*?)<\/div>/.exec(content)?.[1];
    expect(shellInner, '应能匹配到占位横条元素').toBeDefined();
    expect(shellInner).not.toMatch(/<a\s|<nav|data-cms/);
  });

  it('占位横条默认 display: none（宽屏首帧不会出现多余横条），仅 <=pad_v 下显示', () => {
    expect(content).toMatch(/\.header-ssr-shell\s*\{\s*display:\s*none\s*;\s*\}/);
  });

  it('占位横条高度对齐移动端真顶栏（OHeaderMobile --o-header-height: 56px），替换时不产生位移', () => {
    const shellBlock = /html\.js\s+\.header-ssr-shell\s*\{[\s\S]*?\n\}/.exec(content)?.[0];
    expect(shellBlock, '应存在 html.js .header-ssr-shell 规则块').toBeTruthy();
    expect(shellBlock).toMatch(/height:\s*56px/);
    expect(shellBlock).toMatch(/position:\s*fixed/);
  });
});

describe('门控前置条件 — html.js 由 head 内同步脚本打上', () => {
  it('check-dark-mode-v2.js 给 <html> 加 js 类（缺这行门控会静默失效）', () => {
    expect(readFile(bootstrapScriptPath)).toMatch(/document\.documentElement\.classList\.add\('js'\)/);
  });

  it('该脚本仍被 vitepress head 引用，且是同步加载（无 async / defer，保证首帧前生效）', () => {
    const config = readFile(configPath);
    expect(config).toMatch(/\/check-dark-mode-v2\.js/);
    expect(config).not.toMatch(/check-dark-mode-v2\.js[^}]*\basync\b/);
  });
});
