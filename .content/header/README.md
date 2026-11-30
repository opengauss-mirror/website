# 站点头部导航数据（全局组件）

站点 Header 的导航数据源，供 `src-new/components/header/AppHeader.vue`（导航条/语言切换）与 `HeaderTools.vue`（源码入口/用户菜单）消费。这是**全局组件数据而非页面路径**，故目录名为 `header`。

原数据位于 `src-new/data/header/`（index.ts 聚合 + zh.ts/en.ts 导航树），已迁入本目录 + `src-new/data/header/content-bridge.ts`。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文导航树 + 共享全局配置（source_code/lang_options）+ 用户菜单 |
| `en.yaml` | 英文导航树 + 用户菜单 |
| `images/` | 外链内联图标（icon-out-link.svg）+ PICTURE 快捷卡配图（odd/report.png） |

## 数据板块

| 板块 | 所在文件 | 用途 |
|------|---------|------|
| `nav` | zh/en 各自 | 顶部导航树（一级项 → children 分组/条目 + shortcut 快捷链接） |
| `source_code` | 仅 zh | 源码入口（AtomGit/GitHub），双语同值的全局配置 |
| `lang_options` | 仅 zh | 语言切换选项（zh/en 两项本身即双语内容） |
| `user_options` | zh/en 各自 | 登录用户菜单（个人中心/消息中心/退出） |

zh/en 的 nav **条目数不等为业务现状**（中文站比英文站多「开发者成长」组、支持区多「兼容性专区/迁移」组、动态区 shortcut 有 2 张 PICTURE 卡等），两文件按各自站点独立维护，非结构错误。

## 设计原则

- 全局配置（source_code/lang_options）只在 zh.yaml 维护一份，bridge 统一取用，避免双语漂移；locale 差异数据（nav/user_options）分文件
- 字段 snake_case：`withPicture`→`with_picture`（bridge 映射回组件库的 `NavItemT.withPicture`）；其余 id/label/description/href/tag/icon/picture/remark/type/children/shortcut 为组件库 NavItemT 契约字段名，保持不变
- `icon` 值统一为 `./images/icon-out-link.svg?raw`（内联 SVG 外链标记，bridge 在模块作用域一次性 `createSvgIcon` 转组件，不在 computed 中）；`picture` 为普通 PNG 路径（不带 `?raw`，库内 `<img>` 消费）
- `id` 是行为契约：导航项 id 对应样式类 `.nav-content.<id>` 与高亮匹配；user_options 的 id（center/message/logout）由组件库分发行为，**均勿改名**
- `tag` 徽标文案（NEW/new/HOT）为视图渲染值，保留大小写原样（en AI Zone 为 `new`，源数据如此）
- `{MAIN_DOMAIN}` 为环境变量占位符（对齐 download bridge 的 `{ATOMGIT}` 约定），bridge 替换为 `import.meta.env.VITE_MAIN_DOMAIN_URL`；静态外链（atomgit/github/docs 等）已全部展开为绝对 URL
- 新增/调整导航条目时注意同步检查样式：一级 `id` 若新增，`AppHeader.vue` style 中的 `.nav-content.<id>` grid 布局需对应补充

## 消费方式

```ts
// src-new/data/header/content-bridge.ts 保持原 index.ts 的导出形态
import headerData from '~@/data/header/content-bridge';

headerData.nav[lang]        // 已含 withPicture 与组件化 icon
headerData.sourceCode       // 已 createSvgIcon
headerData.langOptions
headerData.userOptions[lang] // {MAIN_DOMAIN} 已替换
```

## Schema

### nav[]（一级导航）

| 字段 | 必填 | 说明 |
|------|------|------|
| `id` | 是 | 高亮/样式契约（download/development/document/learn/approve/community/update） |
| `label` | 是 | 导航文案 |
| `with_picture` | 否 | 图卡面板模式 |
| `children[]` | 否 | 分组（label + children[] 条目） |
| `shortcut[]` | 否 | 快捷链接；`type: PICTURE` 项带 picture/remark/description |

### children 条目 / shortcut 条目

| 字段 | 必填 | 说明 |
|------|------|------|
| `label` | 是 | 文案 |
| `href` | 是 | 站内路径或绝对 URL |
| `description` | 否 | 说明（面板卡片副文案） |
| `tag` | 否 | 徽标（NEW/new/HOT） |
| `icon` | 否 | `./images/icon-out-link.svg?raw`（外链标记） |
| `picture/remark/type` | 否 | PICTURE 快捷卡字段 |

### user_options[]

| 字段 | 必填 | 说明 |
|------|------|------|
| `id` | 是 | 动作分发键（center/message/logout） |
| `label` | 是 | 菜单文案 |
| `target` | 是 | `_blank`/`_self`/`''` |
| `url` | 是 | 链接（可含 `{MAIN_DOMAIN}`；logout 项为空串） |
| `logout` | 否 | true = 登出动作 |
