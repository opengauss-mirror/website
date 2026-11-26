# 结队计划页面（/zh/team-up/）

结队计划页面的数据源，供视图 `TheTeamUp.vue` 消费。仅中文版（`app/en/team-up/` 不存在），故只有 `zh.yaml`。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（banner 文案 + 流程 + 详情卡片） |
| `images/` | 流程步骤图标与序号图标（8 个 SVG，`?raw` 内联消费） |

## 数据板块（按页面视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `title` / `subtitle` | 字符串 | BannerLevel2 主/副标题 |
| `desc` | 字符串 | 页面导语 |
| `process` | 对象 | “结队”流程（4 步骤） |
| `detail` | 对象 | “结队”详情（3 卡片） |

## 设计原则

- 按文件拆分 locale：本页仅有 `zh.yaml`（en 页面不存在）
- 字段统一 snake_case：原 `stepIcon`→`step_icon`、`hrefTitle`→`href_title`
- **SVG 图标以 `?raw` 内联消费**：原数据经 unplugin-icons（`~icons/teamup/xxx.svg`）导入为 Vue 组件，迁移后 SVG 源文件复制到 `images/`（保留原名），yaml 写 `./images/xxx.svg?raw`，组件在模板传参处用 `createSvgIcon(item.icon)` 包裹转回组件（不放进 computed，避免重复创建）；`icon-apply` 等使用 `currentColor`，内联渲染保持暗黑适配
- 图标 zh/en 共用（本页无 en），文件名无语言后缀；主题差异不涉及（图标颜色由 CSS 控制）
- `detail.list[].desc` 允许字符串或字符串数组：数组时模板渲染为带圆点图标的条目列表
- `href` 为空字符串时按钮不渲染（模板 `v-if="item.href"`）；申请链接为站内路径 `/zh/team-up/form/`
- banner 资源（`banner.jpg`、`banner-icon.png`）与模板直接引用的 `icon-right.svg`、`~icons/app` 系列图标属组件级 UI 资源，仍在 `src/assets/category/team-up/`，不迁入本目录（`teamup` icon 集合别名因此保留）

## 消费方式

```ts
import teamUpContent from '#content/team-up';
import { createSvgIcon } from '@opendesign-plus/components';

const data = teamUpContent.zh;
```

```vue
<!-- 模板传参处就地包裹，数据保持原始字符串结构 -->
<OIcon class="process-icon"><component :is="createSvgIcon(item.icon)"></component></OIcon>
<OIcon class="process-step-icon"><component :is="createSvgIcon(item.step_icon)"></component></OIcon>
```

## Schema

### 顶层

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 页面/横幅标题 |
| `subtitle` | 是 | 横幅副标题 |
| `desc` | 是 | 页面导语 |
| `process` | 是 | 流程板块 |
| `detail` | 是 | 详情板块 |

### process.steps[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `icon` | 是 | 步骤图标 SVG（`./images/xxx.svg?raw`） |
| `step_icon` | 是 | 序号图标 SVG（`./images/xxx.svg?raw`） |
| `title` | 是 | 步骤名称（v-for key） |
| `list` | 是 | 说明条目数组（逐行渲染） |

### detail.list[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 卡片标题（v-for key） |
| `desc` | 是 | 文案：字符串或数组（数组渲染圆点条目） |
| `href` | 是 | 跳转链接（空字符串 = 无按钮） |
| `href_title` | 是 | 按钮文案（空字符串 = 无按钮） |
