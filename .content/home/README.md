# 首页（Home）

首页数据源。每条记录是一个完整实体，像 API 返回的数据结构。

## 文件说明

| 文件 | 说明 |
|------|------|
| `organization.yaml` | 首页合作单位实体（中英文共用） |
| `images/organization/` | 合作单位 logo（亮色 / 暗色） |
| `images/banner/` | 历史轮播图遗留图片（当前轮播数据不再引用，见下方迁移说明） |

> **首页轮播图已迁出 YAML**：数据改为 TS 模块维护，位于
> `app/.vitepress/src-new/data/home-banner/index.ts`，图片资源在
> `app/.vitepress/src-new/assets/category/home-banners/`，由 `HomeBanner.vue` 直接 import。
> 新增 / 调整轮播图请改该 TS 文件，字段形态说明见文件头注释。

## 设计原则

- 多语言用 `_zh` / `_en` 后缀，不做顶层 zh/en 分离
- 亮 / 暗主题变体用 `img_light` / `img_dark` 字段；同一张图时两字段指向同一文件
- 不存放前端布局参数

## 新增合作单位

1. 在 `organization.yaml` 列表末尾追加一条记录
2. 把亮色 logo 放到 `images/organization/` 目录下（暗色变体同名加 `_dark` 后缀，无暗色变体时 `img_dark` 与 `img_light` 指向同一文件）
3. 提 PR

## Schema

### organization.yaml

顶层 YAML 数组，中英文共用（名称为专有名词不做翻译）：

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | ✅ | 单位名称 |
| `img_light` | ✅ | 亮色主题 logo |
| `img_dark` | ✅ | 暗色主题 logo（与 `img_light` 相同表示无暗色变体） |
