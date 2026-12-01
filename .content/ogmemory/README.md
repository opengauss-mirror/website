# oGMemory 专区页面（/zh/ogmemory/）

oGMemory 专区页面的数据源，供视图 `app/.vitepress/src-new/views/ogmemory/index.vue` 消费。仅中文版（`app/en/ogmemory/` 不存在），故只有 `zh.yaml`。

原数据硬编码在该 SFC 的 `<script setup>` 与模板中（banner 文案、快速上手三卡片、设计哲学列表、典型案例、FAQ），已提取入本目录；图片资源复制到 `images/` 后，原 `src-new/assets/category/ogmemory/banner.png` 与 `src-new/assets/svg-icons/category/ogmemory/*.svg` 已删除，`app/vite.config.ts` 中不再被引用的 `ogmemory` unplugin-icons 集合已一并移除。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（banner/quickstart/design/case/faq 五个板块） |
| `images/banner.png` | 顶部横幅背景图 |
| `images/*.svg` | 设计哲学三条理念的图标（`?raw` 内联消费） |

## 数据板块（按页面视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `banner` | 对象 | 横幅标题/副标题/背景图 |
| `quickstart` | 对象 | 快速上手三卡片（安装配置/架构/最佳实践） |
| `design` | 对象 | 设计哲学区块（底部「查看完整文档」链接 + 三条理念卡片） |
| `case` | 对象 | 典型案例卡片（OpenClaw 长期陪伴式学习案例） |
| `faq` | 对象 | 常见问题问答列表 |

## 设计原则

- 按文件拆分 locale：仅 `zh.yaml`（站点无 en 页面，禁止编造 en 数据）
- 字段统一 snake_case（`btn_text`、`footer_text`、`footer_href`、`card_title`、`link_text`、`code_example`）
- **SVG 图标 `?raw` 内联**：`design.list[].icon` 原经 unplugin-icons（`~icons/ogmemory/xxx`）导入为组件，迁移后源文件复制入 `images/`（保留原名），yaml 带 `?raw`，模板传参处 `createSvgIcon(...)` 包裹（继承 currentColor，暗黑适配）
- **文档链接占位符**：所有 docs 链接以 `{DOCS_ORIGIN}` 开头，消费时替换为 `import.meta.env.VITE_DOCS_ORIGIN`（与 `download/versions.yaml` 同一约定），锚点保持 percent-encode 原文
- `quickstart.cards[].code` 为代码块整段文本，yaml 用 literal block 书写，换行与空格缩进所见即所得，模板以 `<pre><code>{{ card.code }}</code></pre>` 直出（`.quickstart-body pre` 重置了 UA 的 `margin: 1em 0`/`line-height: normal`，并用 `white-space: pre-wrap` 保持长行折行与原实现一致）；块缩进模式：`|-` 无行尾换行（安装配置卡片），`|` 带单个行尾换行即渲染为行尾空行（架构卡片，对应原模板最后一个代码行后的 `<br />`，勿改成 `|-`）；`code_example: true` 仅安装配置卡片使用，控制代码块是否包 `.code-example` 高亮容器
- FAQ `question` 文本自带「1、」等序号前缀（与原渲染一致），增删条目时需同步维护序号
- 卡片背景图（`public/category/ogmemory-png/*.png`）属于样式资源，仍在 `<style>` 中引用，不入数据

## 消费方式

```ts
import ogmemoryContent from '#content/ogmemory';
import { createSvgIcon } from '@opendesign-plus/components';

const data = ogmemoryContent.zh;
const docsUrl = (href: string) => href.replace('{DOCS_ORIGIN}', import.meta.env.VITE_DOCS_ORIGIN);
```

```vue
<!-- 内联 SVG：模板传参处就地包裹 -->
<OIcon class="design-item-icon"><component :is="createSvgIcon(item.icon)" /></OIcon>
```

## Schema

### banner

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 横幅主标题 |
| `subtitle` | 是 | 横幅副标题（段落说明） |
| `background` | 是 | 背景图（`./images/banner.png`，解析为带 hash 的资源 URL） |

### quickstart

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `cards` | 是 | 卡片数组（见下） |

`cards[]`：

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 卡片标题（v-for key） |
| `btn_text` | 是 | 右上按钮文案 |
| `href` | 是 | 按钮链接（`{DOCS_ORIGIN}` 占位符 + 文档路径） |
| `code` | 否 | 代码块整段文本（literal block：`|-` 无行尾空行 / `|` 带行尾空行），pre 渲染 |
| `code_example` | 否 | 为 `true` 时 code 包在 `.code-example` 高亮容器中 |
| `desc` | 否 | 段落说明（最佳实践卡片） |
| `apis` | 否 | `{ endpoint, desc }` 列表（最佳实践卡片，endpoint 为 v-for key） |

### design

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `footer_text` | 是 | 区块底部链接文案 |
| `footer_href` | 是 | 底部链接（含 percent-encode 锚点） |
| `list` | 是 | 理念列表，元素 `{ icon, title, desc }`；`icon` 为 `./images/*.svg?raw` |

### case

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `card_title` | 是 | 案例卡标题 |
| `desc` | 是 | 案例卡说明 |
| `link_text` | 是 | 案例链接文案 |
| `href` | 是 | 案例链接（`{DOCS_ORIGIN}` 占位符） |

### faq

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `list` | 是 | 问答列表，元素 `{ question, answer }`（question 自带序号，为 v-for key） |

类型声明见 `app/.vitepress/src-new/@types/content/ogmemory.d.ts`（`OgmemoryDataT` 等）。
