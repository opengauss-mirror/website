# 贡献攻略页面（/zh/contribution/ 与 /en/contribution/）

贡献攻略页面的数据源。中英双语页面均存在，zh/en 两份 yaml + 共用 `images/`（本模块无图片，地图底图为组件级资源仍在 `src/assets/category/contribution/`，双语×双主题共 8 张）。

原数据位于 `src/i18n/community/contribution/index.ts`（zh/en 两段），已迁入本目录；`PRINT_MAP` 字段无消费方，未迁入。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文 Tab 文案 + 15 个地图热点链接 |
| `en.yaml` | 英文 Tab 文案 + 15 个地图热点链接 |

## 数据板块

| 板块 | 类型 | 用途 |
|------|------|------|
| `look_map` | 字符串 | 顶部 Tab1「贡献攻略地图」（index 页） |
| `look_desc` | 字符串 | 顶部 Tab2「查看文字版攻略」（detail 页） |
| `link_list` | 数组 | 地图上的透明热点 `<a>`（title + href） |

## 设计原则

- 按文件拆分 locale：zh/en 结构一致；`detail.md` 正文是纯 Markdown 内容，不在本目录
- 字段统一 snake_case：原 `LOOK_MAP/LOOK_DESC/URL/ALT/BLANK` → `look_map/look_desc/url/alt/blank`；原 `PRINT_MAP` 无消费方未迁入
- **`link_list` 数组顺序是样式契约**：`ContributionMap.vue` 用 `a:nth-of-type(n)` + 百分比定位把热点压到地图图上，增删条目或换序会导致所有热点错位；新增热点需同步改样式
- 外链已由 url-config 常量（ATOMGIT_LINK/CLA_LINK/SAGE_LINK/DOCS_ATOMGIT_LINK）展开为绝对 URL；detail 页锚点（含中文锚 `#_3-找到您感兴趣的-sig`）保持原样
- 迁移时修复了 2 个源数据缺斜杠的坏链（`https://atomgit.comsetting/email` → `...com/setting/email`、`https://atomgit.comorg/opengauss/issues` → `...com/org/opengauss/issues`）；个别条目的 `alt` 即等于坏链原文（悬停提示文案，非跳转地址），保留原样
- `blank: true` 渲染 `target="_blank" rel="noopener noreferrer"`
- 原 `src/views/contribution/ContributionTab.vue` 与 `src-new/layouts/LayoutContribution.vue` 完全重复且无任何引用方，已删除

## 消费方式

```ts
import contributionContent from '#content/contribution';

// ContributionMap.vue
const linkList = computed(() => (isZh.value ? contributionContent.zh : contributionContent.en).link_list);
// LayoutContribution.vue
const labels = lang.value === 'zh' ? contributionContent.zh : contributionContent.en;
```

## Schema

### 顶层

| 字段 | 必填 | 说明 |
|------|------|------|
| `look_map` | 是 | Tab1 文案 |
| `look_desc` | 是 | Tab2 文案 |
| `link_list` | 是 | 热点链接数组（顺序即 nth-of-type 定位，勿动） |

### link_list[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `url` | 是 | 目标链接（绝对 URL 或站内 detail 锚点） |
| `alt` | 是 | 悬停 title 文案（可为 URL 文本） |
| `blank` | 是 | 是否新窗口打开 |
