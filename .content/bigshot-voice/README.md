# 大咖之声页面（/zh/bigshot-voice/）

大咖之声（视频案例）页面的数据源，供列表页 `TheBigShot.vue` 与详情页 `TheVideoDetail.vue` 共用。仅中文版（`app/en/bigshot-voice/` 不存在），故只有 `zh.yaml`。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文视频数据（2021-2024 共 4 个年份、9 个专题、98 条视频） |
| `images/` | 专题封面图（img1-img7，跨年份/跨专题共用同一张） |

## 数据板块

| 板块 | 类型 | 用途 |
|------|------|------|
| （顶层） | 数组 | 按年份分组的列表，顺序即页面年份 Tab 顺序 |

## 设计原则

- 按文件拆分 locale：本页仅有 `zh.yaml`（en 页面不存在）
- 字段统一 snake_case：原数据中的 `videoUrl` 已更名为 `video_url`
- 图片就近存放到 `images/`，文件名保留源数据原名（`img1.png` 等）
- 图片路径以 `./images/xxx.png` 书写（带 `./` 前缀），由 OPlusYamlContentVitePlugin 重写为带 hash 的真实 URL（poster 作为 CSS 背景 / `<video poster>` 使用，不带 `?raw`）
- `video_url` 为 OBS 视频相对路径（保留 URL 编码），运行时与 `OBS_JIACAN_LINK` 拼接，勿做二次编码
- `id`（年份分组）与数组下标共同构成详情页 URL 参数 `?id=<id>-<专题下标>-<视频下标>`，**增删年份/专题/视频时注意保持既有下标稳定**
- 不存布局参数（间距、断点、每行卡片数等），只存内容数据

## 消费方式

```ts
import bigshotContent from '#content/bigshot-voice';

const BigShotData = bigshotContent.zh;
// BigShotData: [{ id, year, data: [{ title, poster, list: [{ name, desc, video_url }] }] }]
```

## Schema

### 顶层数组项（年份分组）

| 字段 | 必填 | 说明 |
|------|------|------|
| `id` | 是 | 年份分组 id（详情页 URL 参数依赖，勿改动） |
| `year` | 是 | 年份标签（如 `'2021'`，需加引号避免被解析为数字） |
| `data` | 是 | 该年份下的专题分组列表 |

### data[]（专题分组）

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 专题标题（PC 分组标题 / 移动端折叠面板标题） |
| `poster` | 是 | 专题封面图（`./images/` 相对路径） |
| `list` | 是 | 专题下的视频列表 |

### list[]（视频）

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 主讲人/视频名（可含 `\n`，前端渲染为 `<br />`，用于双人联合视频） |
| `desc` | 是 | 视频简介（卡片封面叠层文案 / 详情页副标题） |
| `video_url` | 是 | OBS 视频相对路径（与 `OBS_JIACAN_LINK` 拼接） |
