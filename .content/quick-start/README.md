# 快速体验页面（/zh/quick-start/）

快速体验页面的数据源，供视图 `TheKnowledge.vue` 消费。仅中文版（`app/en/quick-start/` 不存在），故只有 `zh.yaml`。

原数据位于 `src/i18n/knowledge/`（以 i18n 文案形式维护），已迁入本目录并从 i18n 聚合器下线。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（banner 标题 + 4 大学习板块） |

无 `images/`：页面 banner 图与插图（`banner-secondary.png`、`knowledge.png`）为组件级 UI 资源，仍在 `src/assets/illustrations/`。

## 数据板块

| 板块 | 类型 | 用途 |
|------|------|------|
| `title` | 字符串 | BannerLevel2 标题 |
| `module` | 数组 | 学习板块（基础准备 / 部署安装文档 / 学习视频 / 更多问题） |

## 设计原则

- 按文件拆分 locale：本页仅有 `zh.yaml`（en 页面不存在；原 `knowledge-en.ts` 系 CVE 公告页文案的陈旧副本，无任何消费方，已随目录删除）
- 字段统一 snake_case：原 `moduleTypes`→`module_types`；原 `search` 字段无引用（死数据），未迁入
- 链接全部为静态值：外链由 `url-config` 常量（DOCS_LINK/GITSCM_LINK/RUNOOB_LINK/BILIBILI_LINK2）展开为绝对 URL；站内链接（/zh/blogs/…、/zh/faq/）保持相对路径
- 链接数组顺序即页面条目展示顺序
- 不存布局参数（左侧色块 class `left{index+1}`、断点 768 等仍在模板中）

## 消费方式

```ts
import quickStartContent from '#content/quick-start';

const data = quickStartContent.zh;
// 模板：data.title、data.module、item.module_types ...
```

## Schema

### module[]（学习板块）

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 板块名（PC 左侧色块 / 移动端头部，v-for key） |
| `module_types` | 是 | 条目列表 |

### module[].module_types[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 条目标题（v-for key） |
| `desc` | 是 | 条目说明 |
| `list` | 是 | 链接列表 |

### list[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 链接文案（v-for key） |
| `link` | 是 | 绝对 URL 或站内路径（target=_blank 渲染） |
