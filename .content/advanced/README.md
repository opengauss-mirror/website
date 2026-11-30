# 知识进阶页面（/zh/advanced/）

知识进阶页面的数据源，供视图 `TheAdvanced.vue` 消费。仅中文版（`app/en/advanced/` 不存在），故只有 `zh.yaml`。

原数据位于 `src/i18n/advanced/`，已迁入本目录并从 i18n 聚合器下线。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（4 个进阶步骤、11 个知识条目、35 条链接） |

无 `images/`：步骤序号图（`1.png`~`5.png`）与 banner 插图为组件级资源，仍在 `src/assets/`。

## 数据板块

| 板块 | 类型 | 用途 |
|------|------|------|
| `title` | 字符串 | BannerLevel2 标题 |
| `subhead` | 字符串 | 「进阶步骤」区块标题 |
| `type_docs_label` / `type_video_label` / `type_practice_label` | 字符串 | 三类资料栏目标签 |
| `modules` | 数组 | 进阶步骤（顺序即步骤序号，组件按 index 取序号图） |

## 设计原则

- 按文件拆分 locale：本页仅有 `zh.yaml`。原 `advanced-en.ts` 与 `knowledge-en.ts` 相同，均为 CVE 公告页文案（`security-en.ts`）的陈旧副本，与本页结构无关且无任何消费方，已随目录删除
- 字段统一 snake_case：原 `itemList`→`item_list`、`docsList`→`docs_list`、`videoList`→`video_list`、`optionList`→`option_list`；原 `search` 字段无消费方（死数据），未迁入
- 外链由 `url-config` 常量（DOCS_LINK/OBS_DOWNLOAD_LINK/LAB_LINK）展开为绝对 URL；站内链接（/zh/video/detail、/zh/blogs、）保持相对路径
- 迁移时剔除了原「性能调优 docsList」末尾的空对象 `{}`（会渲染出无文案的悬空链接，属脏数据）
- `desc` 兼作移动端折叠面板的 v-for key，各条目勿重复、勿留空
- 不存布局参数（左侧导航激活态、断点、栏目显隐 v-if 等仍在模板中）

## 消费方式

```ts
import advancedContent from '#content/advanced';

const data = advancedContent.zh;
// 模板：data.title、data.modules、item.item_list、itemType.docs_list ...
```

## Schema

### modules[]（进阶步骤）

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 步骤名 |
| `item_list` | 是 | 知识条目列表 |

### item_list[]（知识条目）

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 条目标题 |
| `desc` | 是 | 条目说明（移动端折叠 key） |
| `docs_list` | 否 | 文档资料链接列表（无则该栏不渲染） |
| `video_list` | 否 | 视频学习链接列表 |
| `option_list` | 否 | 实践操作链接列表 |

### *_list[]（链接）

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 链接文案 |
| `link` | 是 | 绝对 URL 或站内路径（v-for key，需唯一；target=_blank） |
