# openGauss Summit 2026 峰会页（/zh/summit/summit2026/）

峰会 2026 落地页的数据源，供视图 `app/.vitepress/src-new/views/summit/summit2026/TheSummit2026.vue` 统一读取后按楼层下发给各子组件。仅中文版（`app/en/summit/` 不存在），故只有 `zh.yaml`。

原数据分散在 `summit2026/data/`（`index.ts` / `agenda.ts` / `agenda-main.ts` / `guests.ts`）与 `SummitAgenda.vue` 的 `<script setup>` 内联常量（`forumList` / `subForumData` / `subForumLabel`）中，已全部提取入本目录；随数据迁移的图片复制到 `images/` 后，原 `summit2026/img/banner*.{jpg,png}`、`summit2026/img/guests/*.png` 与整个 `summit2026/data/` 目录已删除。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（banner / intro / agenda / guests / partner / review 六个板块） |
| `images/banner.jpg` | 横幅 PC 背景图 |
| `images/banner_pad.jpg` | 横幅平板背景图 |
| `images/banner_mo.png` | 横幅移动端背景图 |
| `images/banner_text_pc.png` | 横幅主视觉文字图 |
| `images/{libo,liyi,zhengwenwen,xuyifan,wangtianyu,pinglei,wangkai,zhangyi,liqiang}.png` | 活动嘉宾头像（9 张，480×480，圆形透明底） |
| `images/{xiongwei,liqing}.png` | 旧名单遗留头像，**当前 `guests.list` 未引用**（2026-12-09 名单调整后保留备查，确认不再复用可删） |

## 数据板块（按页面视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `banner` | 对象 | 顶部横幅：三档断点背景图、主视觉文字图、报名按钮文案 |
| `intro` | 对象 | 大会简介：标题 + 段落数组 |
| `agenda` | 对象 | 会议日程：日期文案、主/分论坛页签、主论坛上午议程、分论坛三会场议程 |
| `guests` | 对象 | 活动嘉宾：头像 + 姓名 + 职务 |
| `partner` | 对象 | 共建单位：类别 + 单位名称 |
| `review` | 对象 | 精彩回顾：历届大会名称 + 页面链接 |

## 设计原则
- **嘉宾名单以 `guests.list` 数组顺序为准**：楼层是 4 列栅格（`<=pad_v` 为 2 列），人数变化不需要改组件。2026-12-09 按最新名单调整为 10 人，原名单中的 熊伟、李庆 已移出 `guests`（其头像文件仍在 `images/` 下未删）。

- **按文件拆分 locale**：仅 `zh.yaml`。站点无 en 页面（`app/en/summit/` 不存在），禁止编造 en 数据。
- **字段统一 snake_case**：原 TS 中的 `bgPad` / `bgMo` / `textImg` / `textAlt` / `linkTitle` / `titleBg` / `dateEn` / `tabTitle` / `mainForum` 已全部改为 `bg_pad` / `bg_mo` / `text_img` / `text_alt` / `link_title` / `title_bg` / `date_latin` / `tab_title` / `main_forum`，消费端同步更新。
- **`date_latin` 不是 locale 后缀**：`date`（12月16日）与 `date_latin`（DEC 16）是同一天的两种书写形式，后者是日程头部右侧的浅色角标。为避免与「按文件拆分 locale」的 `_en` 约定混淆，此处刻意不用 `date_en`。
- **不存布局参数**：列宽、间距、断点等仍留在组件 `<style>` 中；`banner` 的报名按钮跳转地址由 `SummitBanner.vue` 用环境变量 `EVENTS01_LINK` 拼接，不入数据。
- **样式资源不入数据**：`img/floor-img.png`（楼层标题底纹，被本页 6 个组件的 `.title-box` 共用）与 `img/agenda-bg-{pc,mb}.png`（议程卡片底纹，在 `SummitAgenda.vue` 的 `<style>` 中以 `url()` 引用）属于呈现层装饰，保留在 `summit2026/img/`，未迁入本目录。
- **`live` 板块未迁移**：`TheSummit2026.vue` 中 `<SummitLive />` 处于注释停用状态，且原 `live` 数据是 2025 年的直播间 id（`live_id: 16011` 等，名称仍写 "openGauss Summit 2025 主题演讲"），本次按约定不迁移，`SummitLive.vue` 保持原样未改动。待 2026 直播信息确定后，需同时补 `zh.yaml` 的 `live` 板块并把该组件的 `liveId` / `liveTestId` / `titleBg` 字段访问改为 snake_case。
- **多行议题用 `\n`**：`agenda.main_forum[].sessions[].title` 中同一时段的多条议题以换行分隔，消费端 `title.split('\n')` 分行渲染。yaml 用 `|-` 字面块书写（**不要用 `|`**，其行尾换行会多渲染一个空行）。
- **职务可空**：`persons[].post` 与 `sub_forum.list[].items[].host.post` 为空时不渲染职务；原内联数据里 `host: {name:'待定', title:''}` 的空串已转为字段省略。

## 消费方式

```ts
// TheSummit2026.vue：统一读取后按楼层下发
import summitContent from '#content/summit/summit2026';

// 站点无 en 页面，数据只取 zh
const summitData = summitContent.zh;
```

```vue
<SummitAgenda :agenda-data="summitData.agenda" />
<SummitGuests :guest-data="summitData.guests" />
<SummitBanner v-bind="summitData.banner" />
```

类型声明见 `app/.vitepress/src-new/@types/content/summit.d.ts`（`#content/summit/summit2026` 的默认导出为 `{ zh: Summit2026DataT }`）。

## Schema

### banner

| 字段 | 必填 | 说明 |
|------|------|------|
| `bg` | 是 | PC 背景图（`./images/` 相对路径） |
| `bg_pad` | 是 | 平板背景图 |
| `bg_mo` | 是 | 移动端背景图 |
| `text_img` | 是 | 主视觉文字图 |
| `text_alt` | 是 | `text_img` 的无障碍替代文本 |
| `link_title` | 是 | 报名按钮文案 |

### intro

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `title_bg` | 是 | 标题背景英文水印 |
| `desc` | 是 | 段落字符串数组，按顺序成段渲染 |

### agenda

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` / `title_bg` | 是 | 区块标题与英文水印 |
| `date` | 是 | 中文日期文案，如 `12月16日` |
| `date_latin` | 是 | 拉丁字母日期角标，如 `DEC 16` |
| `forum_list` | 是 | 主/分论坛页签文案数组，下标即 `tabType` |
| `main_forum` | 是 | 主论坛议程时段数组（当前仅「上午」，下午待补） |
| `sub_forum` | 是 | 分论坛（下午）议程 |

`main_forum[]`（时段）：

| 字段 | 必填 | 说明 |
|------|------|------|
| `label` | 是 | 时段标签，如 `上午` |
| `sessions[]` | 是 | 议程条目 |
| `sessions[].time` | 是 | 起止时间，如 `10:15-10:50` |
| `sessions[].title` | 是 | 议题；多条议题以换行分隔（`|-` 字面块） |
| `sessions[].persons[]` | 否 | 嘉宾列表 |
| `persons[].name` | 是 | 姓名 |
| `persons[].post` | 否 | 职务，省略则不渲染 |

`sub_forum`：

| 字段 | 必填 | 说明 |
|------|------|------|
| `label` | 是 | 时段标签（`下午`） |
| `list[]` | 是 | 各分论坛 |
| `list[].tab_title` | 是 | 分论坛页签文案 |
| `list[].location` | 是 | 会场 |
| `list[].items[]` | 是 | 议程条目 |
| `items[].time` | 是 | 起止时间 |
| `items[].title` | 是 | 议题 |
| `items[].host.name` | 是 | 主讲人姓名 |
| `items[].host.post` | 否 | 主讲人职务，留空则不渲染 |

### guests

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` / `title_bg` | 是 | 区块标题与英文水印 |
| `list[].avatar` | 否 | 头像（`./images/` 相对路径）。头像未到位时**省略该字段**而不是写空串：`src=""` 会被解析成当前页面 URL 并发出请求，而缺省 `src` 不产生请求，仅按 `alt` 渲染 |
| `list[].name` | 是 | 姓名 |
| `list[].post` | 是 | 职务 |

### partner

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` / `title_bg` | 是 | 区块标题与英文水印 |
| `content[].title` | 是 | 类别，如 `主办单位` |
| `content[].name` | 是 | 单位名称，多个单位以顿号连接 |

### review

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` / `title_bg` | 是 | 区块标题与英文水印 |
| `list[].title` | 是 | 历届大会名称 |
| `list[].link` | 是 | 对应页面路径，如 `/zh/summit/summit2025/` |
