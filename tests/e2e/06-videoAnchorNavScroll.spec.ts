import { test, expect, type Page } from '@playwright/test';

// 锚点落点与 H2 顶部的固定偏移（VideoAnchor.vue scrollToTarget 中的 -100，为吸顶导航栏留白）
const HEADER_OFFSET = 100;

async function scrollY(page: Page) {
  return page.evaluate(() => window.scrollY);
}

// 等滚动动画停稳：连续两次采样相等即认为稳定（上限约 5s）
async function settleScrollY(page: Page) {
  let prev = -1;
  for (let i = 0; i < 50; i++) {
    const y = await scrollY(page);
    if (y === prev) return y;
    prev = y;
    await page.waitForTimeout(100);
  }
  return prev;
}

// 第 nth 个分组 H2 的文档绝对顶部位置
async function h2DocTop(page: Page, nth: number) {
  return page
    .locator('.video-list h2[id]')
    .nth(nth)
    .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
}

async function gotoVideoWithNav(page: Page) {
  // 锚点导航仅在视口宽度 > 1800px 时显示（.title-nav 的 media query）
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/zh/video/?id=1');
  const items = page.locator('ul.title-nav li');
  await expect(items.first()).toBeVisible();
  // 导航项与分组 H2 数量应一致（期望值取自页面自身 DOM 结构，nav_list.key 对应 groups.id 的约定见 .content/video/README.md）
  await expect(page.locator('.video-list h2[id]')).toHaveCount(await items.count());
  await page.evaluate(() => window.scrollTo(0, 0));
  await settleScrollY(page);
  return items;
}

test('视频页锚点导航：先点下方项、再点上方项，应向上滚回对应 H2 而不是继续向下', async ({ page }) => {
  const items = await gotoVideoWithNav(page);

  // 点靠后的导航项：向下滚动，H2 落在视口顶部偏移 100 处
  const far = (await items.count()) - 2;
  await items.nth(far).click();
  const yFar = await settleScrollY(page);
  expect(Math.abs(yFar - ((await h2DocTop(page, far)) - HEADER_OFFSET))).toBeLessThanOrEqual(5);

  // 再点它上方的第一项：必须向上滚（原缺陷为继续向下滚出更远的位置），且落点为第一个 H2 顶部偏移 100
  await items.nth(0).click();
  const yFirst = await settleScrollY(page);
  expect(yFirst).toBeLessThan(yFar);
  expect(Math.abs(yFirst - ((await h2DocTop(page, 0)) - HEADER_OFFSET))).toBeLessThanOrEqual(5);

  // 高亮停留在被点击的第一项
  await expect(items.nth(0)).toHaveClass(/active/);
});

test('视频页锚点导航：手动滚动时高亮跟随滚动位置（window 滚动监听生效）', async ({ page }) => {
  const items = await gotoVideoWithNav(page);

  // 滚到第 1、2 个 H2 之间：越过第 2 项的 200px 触发线、未越过第 3 项，高亮应从第 1 项移到第 2 项
  // （修复前 scroll 监听挂在 documentElement，Chromium 下页面根滚动事件不派发到根元素，本用例必红）
  const mid = ((await h2DocTop(page, 1)) + (await h2DocTop(page, 2))) / 2;
  await page.evaluate((y) => window.scrollTo(0, y), mid);
  await settleScrollY(page);
  await expect(items.nth(1)).toHaveClass(/active/);
});
