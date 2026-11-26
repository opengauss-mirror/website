# 培训认证模块（/zh/training/ 及 signup/ogca|ogcp|ogce）

openGauss 培训认证系列页面的数据源，均无 en 页面（`app/en/training/` 不存在），各目录只有 `zh.yaml`。

| 页面 | 数据目录 | 视图 |
|------|---------|------|
| /zh/training/ 培训认证主页 | `training/zh.yaml` | `src-new/views/training/TheTraining.vue` |
| /zh/training/signup/ogca/ | `training/signup/ogca/zh.yaml` | `TheTrainingSignupOgca.vue` |
| /zh/training/signup/ogcp/ | `training/signup/ogcp/zh.yaml` | `TheTrainingSignupOgcp.vue` |
| /zh/training/signup/ogce/ | `training/signup/ogce/zh.yaml` | `TheTrainingSignupOgce.vue` |

原数据来源两处：视图内硬编码（banner/优势/流程/报名卡片/课程大纲）+ `src/i18n/authentication/`（体系、人才、FAQ；其余键为旧版页面遗留的死数据，未迁入，目录已整体删除，含同为陈旧副本的 authentication-en.ts）。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 各页面数据 |
| `images/` | 合作机构 logo（亮/暗）；主页面另有 5 个流程 SVG 图标 |

## 数据板块

### training/zh.yaml（主页，按视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `banner` | 对象 | 横幅标题/副标题 |
| `system` | 对象 | 认证体系介绍（OGCA/OGCP/OGCE 卡片 + 报名页 detail_url） |
| `advantages` | 对象 | 认证体系优势（6 项，模板按 3+3 分两列） |
| `talent` | 对象 | 认证人才优选（5 家机构 logo 卡） |
| `steps` | 对象 | 认证流程（4 步 + 箭头图标 + 移动端展开文案） |
| `qa` | 对象 | 常见问题解答（引导段外链 + 联系邮箱 + 6 组问答） |

### training/signup/{ogca,ogcp,ogce}/zh.yaml（同构）

| 板块 | 类型 | 用途 |
|------|------|------|
| `breadcrumb` | 对象 | 移动端面包屑（parent 链回主页） |
| `banner` | 对象 | 标题横幅（title/desc） |
| `entry` | 对象 | 报名入口卡片（desc/desc2 两段说明 + partners 机构列表） |
| `course` | 对象 | 课程大纲（guides 折叠面板，序号由模板 index+1 生成） |

## 设计原则

- 按文件拆分 locale：仅 `zh.yaml`（无 en 页面）
- 机构 logo 亮/暗主题拆 `icon_light` / `icon_dark`；跨页面共用同图但**每个页面目录各自存放一份**（yaml 相对路径按所在目录解析，就近原则）
- 主页流程步骤图标为 inline SVG：路径带 `?raw`（`./images/signup.svg?raw` 等），组件在模板传参处用 `createSvgIcon` 包裹消费（currentColor 暗黑适配）；机构 logo 是 PNG 用 `<img>`，不带 `?raw`
- 外链由 url-config 常量（MODB_LINK/VASTDATA_LINK/SHENTONG_DATA_LINK/EDUPLUS_LINK/BIGDATA_10086_LINK/JOB_10086_LINK/ATOMGIT_LINK/GAUSS_CERTIFICATE_EMAIL）展开为绝对 URL/邮箱；站内路径保持相对
- `system[].name` 为小写代码（模板 `toUpperCase()` 展示、key 依赖，勿改）；`steps[].index` 是补零字符串必须加引号
- `qa[].answer` 与 `intro` 类文案按渲染粒度拆分；qa 第 6 条原数据中的 `link`/`url` 字段无消费方且 url 为未展开的 `'${ENMOEDU_LINK}'` 字面量（bug 残留），已丢弃
- 报名页 `partners[]` 含 `name`（作 img alt，满足 img-alt 规范）、`course`、`url`；OGCP/OGCE 的海量数据有「线上/线下」两条，`url` 作 v-for key 需唯一
- 主页 banner 图（`banner.png`/`banner_dark.png`）为组件级主题资源，仍在 `src-new/assets/category/training/`
- 迁移时已顺带清理原 `i18n.authentication` 中约 40 个无消费键（intro/adv/certificattion/signupDetail/折扣活动文案等旧版遗留）；历史内容可查 git

## 消费方式

```ts
import trainingContent from '#content/training';
import ogcaContent from '#content/training/signup/ogca';
import { createSvgIcon } from '@opendesign-plus/components';

const data = trainingContent.zh; // 或 ogcaContent.zh
```

```vue
<!-- 内联 SVG 在模板传参处包裹 -->
<component :is="createSvgIcon(item.icon)" />
<!-- PNG logo 直接 img -->
<img :src="isDark ? item.icon_dark : item.icon_light" :alt="item.name" />
```

## Schema

### training/zh.yaml

| 字段路径 | 类型 | 说明 |
|---------|------|------|
| `banner.title` / `banner.subtitle` | string | 横幅文案 |
| `system.title` / `system.btn_text` | string | 区块标题 / 按钮文案 |
| `system.list[]` | `{name, level, des, detail_url}` | 认证级别卡 |
| `advantages.title` | string | 区块标题 |
| `advantages.list[]` | `{title, desc}` | 优势 6 项 |
| `talent.title/subtitle/btn_text` | string | 人才区块文案 |
| `talent.list[]` | `{name, icon_light, icon_dark, desc, url}` | 机构卡 |
| `steps.title/expand_text/arrow_icon` | string | 流程区文案与箭头图标 |
| `steps.list[]` | `{icon, index, name}` | 步骤（icon 为 `?raw` SVG） |
| `qa.title/intro/intro_link_text/intro_link_url` | string | FAQ 区块文案 |
| `qa.contact/contact_email` | string | 联系提示与邮箱 |
| `qa.list[]` | `{question, answer: string \| string[]}` | 问答 |

### training/signup/*/zh.yaml

| 字段路径 | 类型 | 说明 |
|---------|------|------|
| `breadcrumb.parent_text/parent_url/current_text` | string | 面包屑 |
| `banner.title/desc` | string | 标题横幅 |
| `entry.title/desc/desc2/btn_text` | string | 报名卡片文案 |
| `entry.partners[]` | `{name, course, icon_light, icon_dark, url}` | 报名机构（url 唯一，作 key） |
| `course.title` | string | 大纲标题 |
| `course.guides[]` | `{title, guide: string[]}` | 大纲分组 |
