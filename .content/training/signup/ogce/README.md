# 高级 OGCE 报名页

`/zh/training/signup/ogce/` 页面数据源（仅 zh，无 en 页面），视图为 `src-new/views/training/TheTrainingSignupOgce.vue`。结构与 `../ogca/` 同构，板块与字段说明见 [`../../README.md`](../../README.md) 的「training/signup/{ogca,ogcp,ogce}/zh.yaml（同构）」一节，字段中文名见同目录 `_schema.yaml`。

## 文件说明

| 文件 | 用途 |
|------|------|
| `zh.yaml` | 页面数据（面包屑、横幅、报名入口、课程大纲） |
| `images/` | 合作机构 logo（亮 / 暗），本目录各自存放一份 |

## 数据板块

| 板块 | 类型 | 用途 |
|------|------|------|
| `breadcrumb` | 对象 | 移动端面包屑（parent 链回培训认证主页） |
| `banner` | 对象 | 标题横幅（title / desc） |
| `entry` | 对象 | 报名入口卡片（desc / desc2 两段说明 + partners 已授权合作机构，海量数据有「线上 / 线下」两条） |
| `course` | 对象 | 课程大纲（guides 折叠面板，序号由模板 index+1 生成） |

## 消费方式

```ts
import ogceContent from '#content/training/signup/ogce';

const data = ogceContent.zh;
```
