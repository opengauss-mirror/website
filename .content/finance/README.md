# 金融专区页面（/zh/finance/）

金融专区页面的数据源，供 PC 视图 `TheFinance.vue` 与移动端视图 `FinanceContentMb.vue` 共用。仅中文版（`app/en/finance/` 不存在），故只有 `zh.yaml`。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（6 个板块） |
| `images/` | 优势图标与黑科技配图（11 组 × 亮/暗双主题，共 22 张） |

## 数据板块（按页面视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `version` | 对象 | 金融版本介绍区（标题 + 段落） |
| `advantages` | 对象 | 七大优势卡片（feature + 主题图标 + 说明） |
| `technologies` | 对象 | 四大“黑科技” Tab（标签 + 段落 + 配图） |
| `cases` | 对象 | 成功案例区（标题 + 案例 slug 列表） |
| `interaction` | 对象 | 专区互动卡片（文案 + 跳转链接） |
| `download` | 对象 | 版本下载区（文案） |

## 设计原则

- 按文件拆分 locale：本页仅有 `zh.yaml`（en 页面不存在）
- **案例文案不在本目录维护**：`cases.case_slugs` 只是精选名单，卡片的 company/summary/officialPath/path 由 `src-new/data/finance/content-bridge.ts` 从 `zh/user-practice/**/*.md` 的 frontmatter（showcase loader）匹配而来，保持单一数据源；新增/更换精选案例 = 改 `case_slugs` + 确保对应 md 存在
- 主题图片拆 `img_light` / `img_dark` 字段，文件名保留原名（`safe.png` / `safe_dark.png`）；zh/en 无差异故无语言后缀
- 图片路径以 `./images/xxx.png` 书写（带 `./` 前缀），由 OPlusYamlContentVitePlugin 重写为带 hash 的真实 URL（`<img>` 用法，不带 `?raw`）
- 字段统一 snake_case：原 `jumpLink`→`jump_link`；`ATOMGIT_LINK` 已展开为绝对 URL
- 原数据中的 `version.titleMb1` / `titleMb2` 为无引用死字段，未迁入；移动端标题换行由模板 `title.split('：')` 实现，故 `title` 中的全角冒号不能去掉
- banner 图（`banner-financial*.png`）与卡片背景图属组件级 UI 资源，仍在 `src/assets/category/finance/`，不属本数据源

## 消费方式

```ts
// app/.vitepress/src-new/data/finance/content-bridge.ts
import financeContent from '#content/finance';
export const financeCaseList = financeContent.zh.cases.case_slugs
  .map((slug) => showcaseZhList.find((item) => item.path.includes(slug)))
  .filter(Boolean);
export default financeContent.zh;

// 组件中
import financial, { financeCaseList } from '~@/data/finance/content-bridge';
// 模板：financial.version.title、isLight ? item.img_light : item.img_dark、financeCaseList ...
```

## Schema

### version

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题（含全角「：」，移动端按其拆行） |
| `descs` | 是 | 介绍段落数组 |

### advantages

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `lists[]` | 是 | 优势列表 |
| `lists[].feature` | 是 | 优势名（卡片标题，也是 v-for key） |
| `lists[].img_light/img_dark` | 是 | 亮/暗主题图 |
| `lists[].desc` | 是 | 优势说明 |

### technologies

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `tab_lists[]` | 是 | Tab 列表（顺序即 Tab 顺序，与模板 v-if index 对应） |
| `tab_lists[].title` | 是 | Tab 标签 |
| `tab_lists[].desc_lists[]` | 是 | 段落数组 |
| `tab_lists[].img_light/img_dark` | 是 | 亮/暗主题配图 |

### cases

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `case_slugs[]` | 是 | 精选案例目录名（匹配 user-practice md 路径；顺序即卡片顺序） |

### interaction

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `card_title` | 是 | 卡片标题 |
| `card_desc` | 是 | 卡片行动文案 |
| `jump_link` | 是 | 互动专区绝对 URL（target=_blank） |

### download

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `desc` | 是 | 下载引导文案（按钮文案在 `i18n.finance`） |
