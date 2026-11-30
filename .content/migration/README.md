# 迁移专区页面（/zh/migration/）

迁移专区页面的数据源，供视图 `TheMigration.vue` 消费。仅中文版（`app/en/migration/` 不存在），故只有 `zh.yaml`。

原数据位于 `src/data/migration/`（index.ts + migration-zh.ts + migration-en.ts），已迁入本目录。其中 `migration-en.ts` 与 `migration-zh.ts` **逐字节相同**（建 en 占位时直接复制 zh 且从未翻译/消费），已删除；`/zh/migration/case/` 子页面是纯 md 内容页（无 ts 数据），不在本目录维护。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（优势/流程/视频/实践/互动/下载） |
| `images/` | 优势图标与流程 Tab 选中态图标（14 个 SVG，均 `?raw` 内联消费） |

## 数据板块（按页面视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `banner` | 对象 | 横幅标题 |
| `advantage` | 对象 | 迁移优势 4 卡片 |
| `step` | 对象 | 迁移流程 5 步 Tab（含最大块的 detail/features/requirement） |
| `video` | 对象 | 视频演示（点击弹窗播放 OBS 视频） |
| `practice` | 对象 | 最佳实践案例卡 |
| `interactive` | 对象 | 专区互动 |
| `download` | 对象 | 底部工具下载条 |

## 设计原则

- 按文件拆分 locale：仅 `zh.yaml`（无 en 页面，原 en 文件为 zh 的未翻译复制）
- 字段统一 snake_case：原 `subTitle`→`sub_title`、`iconSelected/iconUnselected`→`icon_selected/icon_unselected`、`stepName`→`step_name`、`showLine`→`show_line`、`caseHref/officalHref`→`case_href/official_href`、`btnText`→`btn_text`、各 `xxxText`→`xxx_text`；原顶层拼写错误 `dowload`→`download`；文本标签按所属板块归位（如 `view_detail_text` 归入 `step`、`type_text` 归入 `practice`）
- **SVG 图标 `?raw` 内联**：`advantage.list[].icon`、`step.list[].icon_selected/icon_unselected` 原经 unplugin-icons（`~icons/migration/xxx.svg`）导入为组件，迁移后源文件复制入 `images/`（保留原名），yaml 带 `?raw`，模板传参处 `createSvgIcon(...)` 包裹（currentColor 暗黑适配）；视图自身 import 的 `right/video/play-video/icon-migration/interactive` 等装饰图标不属数据，仍在 `src/assets/category/migration/`
- `features[].icon` 是渲染判别标记而非资源路径：`right` = 圆点图标（imgRight，视图 import），`'1.'/'2.'` 等 = 序号文本。**序号值必须带引号**（`icon: '1.'`），否则 YAML 会解析成数值导致渲染错误
- `step.list[].id`（migration-evaluate 等）同时用作详情容器 class（`step-<id>`）与案例页锚点，勿改；`href` 指向 `/zh/migration/case/index.html#锚点`（案例内容维护在 case/index.md，标题需带同名 `{#锚点}`）
- `practice.read_case_text/case_href` 对应视图中暂被注释的「阅读案例」按钮，数据保留备用
- 视频/外链 URL 常量（LEARN_VIDEO_LINK/ATOMGIT_LINK）已展开；视频路径中的中文保持原样（与 OBS 实际对象键一致）
- 空文案字段（原 `desc: ''`/`feature: ''`）未迁入，模板以 `v-if` 判空，行为一致

## 消费方式

```ts
import { computed } from 'vue';
import { useCommon } from '@/stores/common';
import migrationContent from '#content/migration';
import { createSvgIcon } from '@opendesign-plus/components';

const data = migrationContent.zh;
const isDark = computed(() => useCommon().theme === 'dark');
```

```vue
<!-- 内联 SVG：模板传参处就地包裹 -->
<component :is="createSvgIcon(item.icon)" />
<component :is="createSvgIcon(selectedStepIndex === i ? item.icon_selected : item.icon_unselected)" />
```

## Schema

### advantage.list[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `icon` | 是 | 内联 SVG（`./images/xxx.svg?raw`） |
| `title` / `desc` | 是 | 卡片标题/说明 |

### step

| 字段 | 必填 | 说明 |
|------|------|------|
| `title/sub_title` | 是 | 区块标题/副标题 |
| `requirement_text` | 是 | 「要求」块标题 |
| `view_detail_text` | 是 | 查看详细按钮文案 |
| `list[]` | 是 | 流程步骤（顺序即 Tab 顺序，序号模板渲染 01-05） |

### step.list[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `id` | 是 | 步骤锚点 id（class `step-<id>` 依赖） |
| `step_name` | 是 | 步骤名 |
| `icon_selected/icon_unselected` | 是 | Tab 两种状态图标（`?raw`） |
| `desc` | 是 | 步骤说明 |
| `href` | 是 | 案例页锚点链接 |
| `detail[]` | 是 | 详情卡片 |
| `requirement[]` | 否 | 「要求」条目（仅 migration-data） |

### detail[] / requirement[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` / `desc` | title 是 | 卡片标题/说明（v-for key 用 title，注意勿重复） |
| `show_line` | 是 | 标题下分隔线 |
| `feature` / `features` | 否 | 引导语 + 条目（features[].icon 见设计原则） |

### video.list / practice.list / interactive.list / download

见 yaml 注释；`practice` 含 `case_href`（备用）与 `official_href`。
