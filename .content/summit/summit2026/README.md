# openGauss Summit 2026 峰会页（/zh/summit/summit2026/）

峰会 2026 落地页的数据源，供视图 `app/.vitepress/src-new/views/summit/summit2026/TheSummit2026.vue` 统一读取后按楼层下发给各子组件。仅中文版（`app/en/summit/` 不存在），故只有 `zh.yaml`。

原数据分散在 `summit2026/data/`（`index.ts` / `agenda.ts` / `agenda-main.ts` / `guests.ts`）与 `SummitAgenda.vue` 的 `<script setup>` 内联常量（`forumList` / `subForumData` / `subForumLabel`）中，已全部提取入本目录；随数据迁移的图片复制到 `images/` 后，原 `summit2026/img/banner*.{jpg,png}`、`summit2026/img/guests/*.png` 与整个 `summit2026/data/` 目录已删除。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文页面数据（banner / intro / live / agenda / guests / partner / review 七个板块） |
| `images/{libo,liyi,xiongwei,liqing,zhengwenwen,xuyifan,wangtianyu,pinglei,wangkai,zhangyi,liqiang}.png` | 活动嘉宾头像（11 张，480×480，圆形透明底，与 `guests.list` 一一对应） |

> banner 的背景图（`banner.jpg` / `banner_pad.jpg` / `banner_mo.png`）与主视觉文字图（`banner_text_pc.png`）原随数据放在 `images/`，2026-12-10 视觉字段撤出数据后已移至组件目录 `views/summit/summit2026/img/`（呈现层资源，与 `floor-img.png` 等同址）。

## 数据板块（按页面视觉顺序）

| 板块 | 类型 | 用途 |
|------|------|------|
| `banner` | 对象 | 顶部横幅：仅报名按钮跳转链接（视觉资源与按钮文案固化在 `SummitBanner.vue`） |
| `intro` | 对象 | 大会简介：简介段落（标题与英文水印固化在 `SummitIntro.vue`） |
| `live` | 对象 | 会议直播：区块标题与英文水印 + 直播间列表（id / 测试 id / 名称 / 时段 / 访问令牌） |
| `agenda` | 对象 | 会议日程：主论坛议程条目、分论坛三会场议程（标题/日期角标/页签文案/时段划分固化在 `SummitAgenda.vue`） |
| `guests` | 对象 | 活动嘉宾：头像 + 姓名 + 职务（标题与水印固化在 `SummitGuests.vue`） |
| `partner` | 对象 | 共建单位：类别 + 单位名称（标题与水印固化在 `SummitPartner.vue`） |
| `review` | 对象 | 精彩回顾：历届大会名称 + 页面链接（标题与水印固化在 `SummitReview.vue`） |

## 设计原则
- **嘉宾名单以 `guests.list` 数组顺序为准**：楼层是 4 列栅格（`<=pad_v` 为 2 列），人数变化不需要改组件（当前 11 人，熊伟、李庆已于后续名单调整加回）。

- **按文件拆分 locale**：仅 `zh.yaml`。站点无 en 页面（`app/en/summit/` 不存在），禁止编造 en 数据。
- **字段统一 snake_case**：原 TS 中的 `bgPad` / `bgMo` / `textImg` / `textAlt` / `linkTitle` / `titleBg` / `dateEn` / `tabTitle` / `mainForum` / `liveId` / `liveTestId` 已全部改为 `bg_pad` / `bg_mo` / `text_img` / `text_alt` / `link_title` / `title_bg` / `date_latin` / `tab_title` / `main_forum` / `live_id` / `live_test_id`，消费端同步更新。
- **不存布局参数**：列宽、间距、断点等仍留在组件 `<style>` 中。报名按钮跳转地址是内容数据，入 `banner.link`（绝对 URL 直写，不走 Vite 资源管线）；原先由 `SummitBanner.vue` 用环境变量 `EVENTS01_LINK` 拼接 `t/bu6zim` 后缀的逻辑已删除（2026-12-10 随本次提取一并清理，`url-config` 中的常量已移除）。
- **banner 视觉字段已撤出数据**（2026-12-10）：背景图、主视觉文字图、替代文本、按钮文案不再需要内容侧配置，全部固化在 `SummitBanner.vue` 内（图片移至 `views/summit/summit2026/img/`）；`banner` 板块仅剩 `link` 一个字段，CMS 编辑站的 banner 表单相应只显示报名链接。
- **样式资源不入数据**：`img/floor-img.png`（楼层标题底纹，被本页 6 个组件的 `.title-box` 共用）、`img/agenda-bg-{pc,mb}.png`（议程卡片底纹，在 `SummitAgenda.vue` 的 `<style>` 中以 `url()` 引用）与 `img/banner*.{jpg,png}`（banner 背景图与主视觉文字图，2026-12-10 从数据撤回）属于呈现层装饰，保留在 `summit2026/img/`，未迁入本目录。
- **`live` 板块（2026 直播间）**：楼层已在 `TheSummit2026.vue` 中启用，数据由原先内联在调用处迁入本文件。`live_id` / `live_test_id` / `token` **必须加引号**：`live_id` 是纯数字串，不加引号会被解析成 number；`token` 存在以数字开头且含 `e` 的值（如 `3317e82d…`），加引号可彻底规避这类歧义。
- **`token` 是播放凭证**：`SummitLive.vue` 的 `createLiveUrl` 将其作为 `token` 查询参数拼进 `${VHALLYUN_URL}/v2/watch/{live_id}`，完整形式为 `...&lang=zh&landScape=true&thirdId={uuid}&token={token}`。每个直播间一条；缺失时拼成空值（`token=`）而非省略该参数。
- **多行议题用 `\n`**：`agenda.main_forum[].title` 中同一时段的多条议题以换行分隔，消费端 `title.split('\n')` 分行渲染。yaml 用 `|-` 字面块书写（**不要用 `|`**，其行尾换行会多渲染一个空行）。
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
<SummitBanner :link="summitData.banner.link" />
```

类型声明见 `app/.vitepress/src-new/@types/content/summit.d.ts`（`#content/summit/summit2026` 的默认导出为 `{ zh: Summit2026DataT }`）。

## Schema

### banner

| 字段 | 必填 | 说明 |
|------|------|------|
| `link` | 是 | 报名按钮跳转地址，绝对 URL 直写（如 `https://events01.huawei.com/t/bu6zim`） |

> 背景/文字图与按钮文案等视觉字段已于 2026-12-10 撤出数据，固化在 `SummitBanner.vue`（图片位于 `views/summit/summit2026/img/`）。

### intro

| 字段 | 必填 | 说明 |
|------|------|------|
| `desc` | 是 | 段落字符串数组，按顺序成段渲染 |

> 区块标题「大会简介」与英文水印 `INTRODUCTION` 已于 2026-12-10 撤出数据，固化在 `SummitIntro.vue` 内。

### live

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 区块标题 |
| `title_bg` | 是 | 标题背景英文水印 |
| `list` | 是 | 直播间数组，顺序即楼层按钮顺序，**第一项为主会场**（`link-main`，占满整行） |
| `list[].live_id` | 是 | 直播间 id，字符串（加引号） |
| `list[].live_test_id` | 是 | 测试直播间 id，字符串；当前仅作 `v-for` 的 key，组件未用于切换环境 |
| `list[].name` | 是 | 直播间名称，渲染在按钮上并作为下拉框 label |
| `list[].time` | 否 | 时段；当前楼层未渲染，留作后续展示 |
| `list[].token` | 否 | 播放访问令牌，拼进 liveUrl 的 `token` 查询参数 |

### agenda

| 字段 | 必填 | 说明 |
|------|------|------|
| `main_forum` | 是 | 主论坛议程条目数组（组件按条目起始小时自动分为上午/下午两段渲染） |
| `sub_forum` | 是 | 分论坛议程 |

> 区块标题「会议日程」、英文水印 `AGENDA`、日期角标（`12月16日` / `DEC 16`）、主/分论坛页签文案与时段划分已于 2026-12-10 撤出数据，固化在 `SummitAgenda.vue` 内。

`main_forum[]`（议程条目）：

| 字段 | 必填 | 说明 |
|------|------|------|
| `time` | 是 | 起止时间，如 `10:15-10:50`；起始小时 <12 归上午段、≥12 归下午段 |
| `title` | 是 | 议题；多条议题以换行分隔（`|-` 字面块） |
| `persons[]` | 否 | 嘉宾列表 |
| `persons[].name` | 是 | 姓名 |
| `persons[].post` | 否 | 职务，省略则不渲染 |

> 2026-12-10 结构扁平化：撤除原 `main_forum[].sessions[]` 时段包装层（`label` 撤出后仅剩单键，为冗余嵌套），`main_forum` 直接是条目数组；上午/下午时段由组件按条目起始小时分组渲染，下午议程补充后直接追加到数组即自动归入下午时段。

`sub_forum`：

| 字段 | 必填 | 说明 |
|------|------|------|
| `list[]` | 是 | 各分论坛 |
| `list[].tab_title` | 是 | 分论坛页签文案 |
| `list[].location` | 是 | 会场 |
| `list[].items[]` | 是 | 议程条目 |
| `items[].time` | 是 | 起止时间 |
| `items[].title` | 是 | 议题 |
| `items[].host.name` | 是 | 主讲人姓名 |
| `items[].host.post` | 否 | 主讲人职务，空值不渲染（「待定」主讲人统一写 `post: ''` 占位，字段在编辑表单中始终可见） |

> 分论坛时段标签（`下午`）已于 2026-12-10 撤出数据，固化在 `SummitAgenda.vue` 内。

### guests

| 字段 | 必填 | 说明 |
|------|------|------|
| `list[].avatar` | 否 | 头像（`./images/` 相对路径）。头像未到位时**省略该字段**而不是写空串：`src=""` 会被解析成当前页面 URL 并发出请求，而缺省 `src` 不产生请求，仅按 `alt` 渲染 |
| `list[].name` | 是 | 姓名 |
| `list[].post` | 是 | 职务 |

> 区块标题「活动嘉宾」与英文水印 `EVENT GUESTS` 已于 2026-12-10 撤出数据，固化在 `SummitGuests.vue` 内。

### partner

| 字段 | 必填 | 说明 |
|------|------|------|
| `content[].title` | 是 | 类别，如 `主办单位` |
| `content[].name` | 是 | 单位名称，多个单位以顿号连接 |

> 区块标题「共建单位」与英文水印 `COLLABORATOR` 已于 2026-12-10 撤出数据，固化在 `SummitPartner.vue` 内。

### review

| 字段 | 必填 | 说明 |
|------|------|------|
| `list[].title` | 是 | 历届大会名称 |
| `list[].link` | 是 | 对应页面路径，如 `/zh/summit/summit2025/` |

> 区块标题「精彩回顾」与英文水印 `HIGHLIGHTS REVIEW` 已于 2026-12-10 撤出数据，固化在 `SummitReview.vue` 内。
