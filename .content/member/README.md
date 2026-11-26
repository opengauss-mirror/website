# 组织成员页面（/zh/member/ 与 /en/member/）

组织成员页面的数据源，供列表页 `TheMember.vue`（`/zh|en/member/`）与历届理事会页 `TheMemberBoard.vue`（`/zh|en/member/detail/`）共用。中英双语，zh/en 共用 `images/`。

原数据分散在 `src/data/member/`（data.ts 成员原始列表 + member-zh/en.ts 组装排序 + sort.ts 排序逻辑）与 `src/i18n/community/member/`（UI 文案），已全部迁入本目录，运行时不再做排序计算。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 中文组织数据（7 个分组 + 2 届理事会，317 名成员） |
| `en.yaml` | 英文组织数据（同结构，319 名成员，兰州用户组英文比中文多 2 人） |
| `images/` | 成员头像（271 张，zh/en 共用同一张，按拼音人名命名） |

## 数据板块

| 板块 | 类型 | 用途 |
|------|------|------|
| `page_title` | 字符串 | 页面标题（banner） |
| `git_text` | 字符串 | 「前往AtomGit仓库主页」链接文案 |
| `email_text` | 字符串 | 「邮件列表：」标签 |
| `namel_text` | 字符串 | 「核心成员：」标签 |
| `view_board` | 字符串 | 「查看历届理事会成员」按钮文案 |
| `board_text` | 字符串 | 历届理事会页标签 |
| `member_list` | 数组 | 组织分组（顾问委员会/理事会/用户委员会/技术委员会/品牌宣传委员会/秘书处/用户组） |
| `member_list_old` | 数组 | 历届理事会（member/detail/ 页） |

## 设计原则

- 按文件拆分 locale，字段名相同；`member_list` / `member_list_old` 两文件结构必须一致
- 字段统一 snake_case：原 `gitPath`→`git_path`、`nameText`→`name_text`、`emial`→`email`（拼写错误已修正）；原 `i18n` 大写常量 `PAGE_TITLE` 等→`page_title` 等
- 头像就近存放 `images/`，保留原文件名（如 `jiangdayong.png`）；zh/en 同一人共用同一张，无语言后缀
- **成员顺序即页面展示顺序**：原 `sort.ts` 的「主席/理事长置顶 + 其余按单位拼音」及 TC 按姓名排序的逻辑已在迁移时预计算落盘；委员类分组 zh/en 保持同序（按 img 文件名对应同一人），新增/调整成员时两文件同步改
- `git_path` 已展开 `ATOMGIT_LINK` 为绝对 URL（`https://atomgit.com/...`）
- `company` 用 `\n` 分行（块标量 `|-` 书写），前端按行渲染
- `wider: wider` 为长姓名卡片的样式标记，迁移自原数据，保留
- 用户组（ogug）`children` 最后一项是引导块（`other/other1/other2/email`），无 `list`，模板按 `other` 存在与否分支渲染
- 不存布局参数（Tab/锚点滚动、栅格列数等仍在组件中）

## 消费方式

```ts
import { computed } from 'vue';
import { useData } from 'vitepress';
import memberContent from '#content/member';

const { lang } = useData();
const memberData = computed(() => (lang.value === 'zh' ? memberContent.zh : memberContent.en));
// 模板：memberData.member_list、memberData.page_title、item.git_path、item.email、item.name_text、user.img ...
```

## Schema

### member_list[] / member_list_old[]（组织分组）

| 字段 | 必填 | 说明 |
|------|------|------|
| `name` | 是 | 分组名称（Tab / 折叠面板标题；引导块无此字段） |
| `id` | 否 | 锚点 id（PC 端滚动定位依赖，勿改；如 `board`、`ShenZhen`） |
| `git_path` | 否 | 组织仓库绝对 URL |
| `email` | 否 | 组织邮件列表（mailto 展示） |
| `name_text` | 否 | 成员列表说明文案（如「理事会成员：」） |
| `list` | 否* | 成员列表（与 `children` 互斥） |
| `children` | 否* | 子分组列表（用户组用，结构同分组；末项为引导块） |

\* 普通分组必须有 `list`；`ogug` 用 `children`。

### 引导块（children 末项）

| 字段 | 必填 | 说明 |
|------|------|------|
| `other` | 是 | 引导主文案（如「你的城市还没有用户组?」） |
| `other1` | 是 | 副文案（可空串） |
| `other2` | 是 | 邮件申请提示（行内拼接 mailto 链接，保留尾部空格） |
| `email` | 是 | 申请邮箱 |

### list[]（成员）

| 字段 | 必填 | 说明 |
|------|------|------|
| `img` | 是 | 头像（`./images/xxx.png`，zh/en 同一人同文件名） |
| `name` | 是 | 姓名 |
| `title` | 否 | 职务（如 `理事长`/`Member`/`Chair`） |
| `company` | 否 | 单位/头衔（`\n` 分行显示） |
| `email` | 否 | 邮箱（显示 mail 图标） |
| `wider` | 否 | 长名字样式标记（值固定 `wider`） |
