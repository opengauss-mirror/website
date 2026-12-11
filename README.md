# openGauss-website

[openGauss 社区官网](https://opengauss.org/zh/)的源码仓库，基于 VitePress（Vue 3 + TypeScript）构建。大部分页面纯静态渲染，少部分功能模块（日历、CVE、搜索、筛选）需要后端部署配合运行。

[English](README_EN.md) | 简体中文

## 快速开始

前置环境：

- 包管理器 pnpm

安装依赖（`pnpm install` 会触发 `postinstall`，从上游规范仓同步 SEO/GEO 规范与各维度配套 skills 到 `rules/seo-geo/`（skills 落 `rules/seo-geo/skills/`）；离线 / CI 环境可用环境变量跳过，详见 [AGENTS.md](AGENTS.md) 第 3.1 节）：

```shell
pnpm install
```

外部技能不入 git，克隆后另跑一次 `pnpm skills:install` 恢复（来源与通道见 [AGENTS.md](AGENTS.md) 第 4 节「Skills」）：

```shell
pnpm skills:install
```

启动开发服务器：

```shell
pnpm dev
```

生产构建（先从外部博客源同步数据再构建；完整克隆上该命令首步会因 `git fetch --unshallow` 报错，可直接跑后两步，详见 [AGENTS.md](AGENTS.md) 第 1 节）：

```shell
pnpm build
```

## 常用命令

| 命令 | 用途 |
|------|------|
| `pnpm dev` | 启动开发服务器 |
| `pnpm build` | 生产构建（先同步博客数据） |
| `pnpm build:geo` | 生产构建（排除博客/活动/新闻页） |
| `pnpm preview` | 预览构建产物 |
| `pnpm lint` / `pnpm fix` | ESLint 检查 / 自动修复（`fix` 只覆盖旧版 `src/`；`src-new` 的修复靠 `pnpm lint --fix` 或手动改） |
| `pnpm lint:components` | 对本地 `opendesign/` 组件库跑 ESLint |
| `pnpm test:unit` / `pnpm test:cov` | 单元测试 / 覆盖率 |
| `pnpm test:contract` | 产物契约测试（先构建再检查产物） |
| `pnpm test:e2e` | Playwright 端到端测试 |
| `pnpm sync:blogs` | 从外部博客源同步博客首页数据 |
| `pnpm skills:install` | 按 skills-lock.json 恢复 skills-lock.json 里的技能到 `.agents/skills/` |
| `pnpm geo-specs:sync` | 同步 SEO/GEO 规范与配套 skills（`pnpm install` 时自动运行） |

命令以 `package.json` 的 `scripts` 为准；测试命令的前置条件与行为提示见 [AGENTS.md](AGENTS.md) 第 5 节。

## 目录结构

```text
app
  ├─ zh / en            # 中英文 md 页面（双语镜像）
  ├─ vite.config.ts     # Vite 配置
  └─ .vitepress
    ├─ config.ts        # 入口配置 + SEO/TDK 注入钩子
    ├─ public           # 静态资源文件，不参与打包编译
    ├─ src              # 旧版源码（别名 @/，兼容维护，禁止新增引用）
    │   └─ api/ assets/ components/ data/ i18n/ layouts/ shared/ stores/ views/ ...
    └─ src-new          # 新版源码（别名 ~@/，所有新功能在此开发）
        └─ api/ @types/ assets/ components/ composables/ data/ i18n/ layouts/ shared/ stores/ tokens/ utils/ views/
tests                   # 单测（unit/）、产物契约（contract/）、e2e 用例（e2e/）与测试辅助（helpers/）
scripts                 # 博客同步、SEO/GEO 规范同步、llms.txt 生成等脚本
.content                # 页面静态数据源（YAML，11 个模块目录；数据链路见 rules/architecture.md）
.geo                    # TDK / JSON-LD / sitemap 记录（构建时注入）
opendesign              # 本地 OpenDesign 组件库（路径别名 opendesign 指向此）
rules                   # 代码规范（本文件下节索引）
```

## 参与贡献

1. Fork 本仓库
2. 从 `v2` 分支新建功能分支（命名 `feature/xxx` / `fix/xxx`，分支策略见 [rules/git.md](rules/git.md)）
3. 提交代码（提交信息格式 `type(scope): 描述`，见 [rules/git.md](rules/git.md)）
4. 向 `v2` 分支提 Pull Request

注意：请使用 `git rebase -i` 合并 commit，确保每次 PR 只有一次 commit。仓内没有配置 git hooks，`git commit` 不会被自动拦截；提交前请自行完成 ESLint 检查（`pnpm lint`），完整检查清单见 [AGENTS.md](AGENTS.md) 的「提交前检查」。

## 规范说明

命名约定、组件规范、TypeScript、API 与状态管理、样式、架构、Git 工作流等开发规范统一放在 [rules/](rules/) 目录，是这些约定的唯一来源，本 README 不复述：

| 规范领域 | 文件 |
|---------|------|
| 命名约定（路径别名、文件/组件/变量/资源文件/i18n key/CSS 命名） | [rules/naming.md](rules/naming.md) |
| 组件规范 | [rules/components.md](rules/components.md) |
| TypeScript 规范 | [rules/typescript.md](rules/typescript.md) |
| API 与状态管理 | [rules/api-and-state.md](rules/api-and-state.md) |
| 样式规范 | [rules/styling.md](rules/styling.md) |
| 架构规范（双目录结构、`.content/` 数据链路、i18n 双语同步） | [rules/architecture.md](rules/architecture.md) |
| Git 工作流（提交信息、分支策略、MR 规范） | [rules/git.md](rules/git.md) |

## 更多文档

- 给 AI 编码工具的工作指南：[AGENTS.md](AGENTS.md)（项目速览、常用命令、SEO/GEO 机制、分支与环境、提交前检查）
- 各内容模块的数据格式说明：`.content/<模块>/README.md`
- 测试规范：[.agents/skills/testing/SKILL.md](.agents/skills/testing/SKILL.md)

### Get Help

- IRC： #opengauss-infra
- Mail: infra@opengauss.org
