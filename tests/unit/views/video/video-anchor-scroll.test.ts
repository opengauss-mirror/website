import { expect, describe, it } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
// tests/unit/views/video/ → 上溯 5 级到仓库根
const rootDir = resolve(__dirname, '../../../../../');
const anchorPath = resolve(rootDir, 'app/.vitepress/src/views/video/VideoAnchor.vue');

describe('VideoAnchor 锚点滚动回归守卫（点击导航项后页面反而继续向下滚）', () => {
  it('VideoAnchor.vue 源文件存在', () => {
    expect(existsSync(anchorPath)).toBe(true);
  });

  const content = readFileSync(anchorPath, 'utf-8');

  it('滚动目标按视口位置换算：window.scrollY + rect.top - 偏移，不再做容器 rect.top 差值', () => {
    // 旧实现 container.scrollTop + (elTop - containerTop)：页面根滚动时根元素 rect.top 恒为 -scrollTop，
    // 差值换算会把当前滚动量重复计入（目标 = 期望位置 + 当前 scrollTop），从页顶第一次点击正常、
    // 之后再点任何项都继续向下滚——尤其点上方项时方向完全相反
    expect(content).toMatch(/window\.scrollY\s*\+\s*el\.getBoundingClientRect\(\)\.top\s*-\s*100/);
    expect(content).not.toContain('containerTop');
  });

  it('调用 window.scrollTo，不再对滚动容器元素调 scrollTo', () => {
    expect(content).toMatch(/window\.scrollTo\(\{/);
    expect(content).not.toMatch(/container\.scrollTo\(/);
  });

  it('scroll 监听目标为 window（Chromium 不向根元素派发页面 scroll 事件，监听根元素永不触发，滚动联动高亮失效）', () => {
    expect(content).toMatch(/window\.addEventListener\('scroll'/);
    expect(content).toMatch(/window\.removeEventListener\('scroll'/);
    expect(content).not.toMatch(/document\.documentElement/);
  });

  it('滚动激活按视口位置判断，且无命中项时不清空当前高亮', () => {
    // 旧实现 el.getBoundingClientRect().top - containerTop 同样被 -scrollTop 污染，条件恒假，
    // activeList 为空时还把 undefined 写回 currentIndex，高亮会被整条清掉
    expect(content).toMatch(/getBoundingClientRect\(\)\.top\s*<\s*200/);
    expect(content).toMatch(/if\s*\(activeList\.length\)\s*\{/);
  });
});
