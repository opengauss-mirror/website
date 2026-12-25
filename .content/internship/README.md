# 开源实习页面（/zh/internship/）

开源实习页面的数据源，供视图 `app/.vitepress/src-new/views/internship/` 下的 `TheInternship.vue` 及其子组件消费。仅中文版（`app/en/internship/` 不存在），故只有 `zh.yaml`。

原数据硬编码在 `components/internshipTask.ts`（外链与模板下载路径）、`components/types.ts`（联系邮箱与模板常量）、各 SFC 的 `<script setup>` 与模板中（任务卡列表、区块标题、咨询文案），已提取入本目录；图片资源复制到 `images/` 后，原 `src-new/assets/category/internship/*.png` 与 `src-new/assets/svg-icons/category/internship/*.svg` 已删除，`app/vite.config.ts` 中不再被引用的 `internship` unplugin-icons 集合已一并移除。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（intro/apply/receive/submit/salary/tasks/reward/faq/consult 板块 + 公共邮箱） |
| `images/*.png` | 二维码、流程图、奖励卡背景等位图（`<img>` / CSS 背景消费，不带 `?raw`） |
| `images/*.svg` | 流程四步与奖励三卡的内联图标（`?raw` 消费，`createSvgIcon` 包裹） |

## 数据板块（按页面视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `contact_email` | 字段 | 全页公共联系邮箱（咨询/介绍/证明申请/优秀实习卡共用） |
| `intro` | 对象 | 实习介绍区：区标题、流程四步图标、长期说明列表 |
| `apply` | 对象 | 「申请实习」步骤卡：体验任务 issue 链接、申请材料模板下载 |
| `receive` | 对象 | 「领取任务」步骤卡：邮件模板下载、其他社区实习外链 |
| `submit` | 对象 | 「提交任务」步骤卡：亮/暗流程图、AI 辅助编码工具页外链 |
| `salary` | 对象 | 「薪资与证明」步骤卡：证明申请材料模板下载 |
| `tasks` | 对象 | 实习任务区：区标题、「查看全部」链接、六张任务卡片 |
| `reward` | 对象 | 实习薪资与证明区：三张奖励卡的图标与亮/暗背景图 |
| `faq` | 对象 | 实习规则FAQ区标题 |
| `consult` | 对象 | 帮助咨询区：区标题、引导文案、亮/暗二维码 |

## 设计原则

- 按文件拆分 locale：仅 `zh.yaml`（站点无 en 页面，禁止编造 en 数据）
- 字段统一 snake_case（`test_task_url`、`template_file`、`link_text`、`view_all_url` 等）
- **正文文案仍走 i18n**：`app/.vitepress/src-new/i18n/internship/internship-zh.ts` 中的步骤说明、FAQ 问答、奖励卡文案、薪资表格等成段正文不在本目录重复存储；yaml 只存原组件/数据文件里硬编码的区标题、链接、任务卡、素材路径
- **SVG 图标 `?raw` 内联**：`intro.steps[].icon`、`reward.cards[].icon` 原经 unplugin-icons（`~icons/internship/xxx`）导入为组件，迁移后源文件复制入 `images/`（保留原名），yaml 带 `?raw`，模板传参处 `createSvgIcon(...)` 包裹（继承 currentColor，暗黑适配）
- **主题变体**：`bg_light`/`bg_dark`、`qr_code_light`/`qr_code_dark`、`flow_img_light`/`flow_img_dark` 成对出现，组件按 `theme` 取值
- **public 下载资源不入 images/**：`template_file` 等指向 `app/.vitepress/public/category/internship/` 下的 rar/txt，以 `/category/internship/<原文件名>` 绝对路径书写（经 Vite 管线会带 hash 且中文文件名下载模板需保持原路径）
- 顶部 banner 图仍由页面 frontmatter（`app/zh/internship/index.md` 的 `bannerImg`/`bannerImgDark`，public 资源）提供，不在本目录
- 领取任务卡 01–04 步骤文案含 `<code>` 命令标记（/intern-assign 等），属富文本标记而非纯数据，保留在 `ReceiveTask.vue` 模板中

## 消费方式

```ts
import internshipContent from '#content/internship';
import { createSvgIcon } from '@opendesign-plus/components';

const data = internshipContent.zh;
```

```vue
<!-- 内联 SVG：模板传参处就地包裹 -->
<OIcon class="card-icon"><component :is="createSvgIcon(card.icon)" /></OIcon>

<!-- <img> 消费带 hash 的资源 URL，按主题取亮/暗 -->
<img :src="isDark ? data.consult.qr_code_dark : data.consult.qr_code_light" alt="qrcode" />
```

## Schema

### contact_email

| 字段 | 必填 | 说明 |
|------|------|------|
| `contact_email` | 是 | 联系邮箱（顶层字段，渲染为 mailto 链接） |

### intro

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 「实习介绍」区标题 |
| `steps[].id` | 是 | 步骤标识：`apply`/`receive`/`submit`/`salary` |
| `steps[].icon` | 是 | 步骤图标（`./images/*.svg?raw`，内联消费） |
| `notes[]` | 是 | 活动描述下方的长期说明列表（逐条 `<li>` 渲染） |

### apply

| 字段 | 必填 | 说明 |
|------|------|------|
| `test_task_url` | 是 | 体验任务 issue 外链（「点我体验」链接） |
| `template_file` | 是 | 申请材料模板下载路径（public 静态资源） |
| `template_filename` | 是 | 另存为文件名 |

### receive

| 字段 | 必填 | 说明 |
|------|------|------|
| `email_template_file` | 是 | 任务认领邮件模板下载路径（public 静态资源） |
| `email_template_filename` | 是 | 另存为文件名 |
| `other_internship_links.mindspore/openeuler/openubmc/vllm` | 是 | 其他社区实习官网外链（链接文案走 i18n `internship.mindspore` 等键） |

### submit

| 字段 | 必填 | 说明 |
|------|------|------|
| `flow_img_light` / `flow_img_dark` | 是 | 提交任务流程图（亮/暗，`<img>` 消费，不带 `?raw`） |
| `ai_coding_url` | 是 | AI 辅助编码工具页外链（链接文案走 i18n `attention1Link`） |

### salary

| 字段 | 必填 | 说明 |
|------|------|------|
| `cert_template_file` | 是 | 实习证明申请材料模板下载路径（public 静态资源） |
| `cert_template_filename` | 是 | 另存为文件名 |

### tasks

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 「实习任务」区标题 |
| `link_text` | 是 | 任务卡「查看实习任务」链接文案 |
| `view_all_text` / `view_all_url` | 是 | 区块底部「查看全部实习任务」链接文案与地址 |
| `list[].title` | 是 | 任务卡标题（兼作 v-for key） |
| `list[].url` | 是 | 任务 issue 外链 |
| `list[].desc` | 是 | 任务简介 |

### reward

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 「实习薪资与证明」区标题 |
| `cards[].id` | 是 | 卡片标识：`salary`/`certificate`/`outstanding`（数组顺序即页面顺序，组件按序解构） |
| `cards[].icon` | 是 | 卡片图标（`./images/*.svg?raw`，内联消费） |
| `cards[].bg_light` / `bg_dark` | 是 | 卡片背景图（亮/暗，CSS `background-image` 消费） |

### faq

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 「实习规则FAQ」区标题（问答内容走 i18n `faqQ1-3`/`faqA1-3`） |

### consult

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 「帮助咨询」区标题 |
| `tip` | 是 | 公众号扫码引导文案 |
| `contact_label` | 是 | 「联系邮箱：」标签文案 |
| `qr_code_light` / `qr_code_dark` | 是 | 二维码图片（亮/暗，`<img>` 消费，不带 `?raw`） |
