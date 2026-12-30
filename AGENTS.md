# openGauss Website — Agent 指南

> 本文件是所有 AI 编码工具（Claude Code、OpenCode、Cursor、Codex、Trae 等）在本仓工作的**唯一入口**，
> 遵循 [agents.md](https://agents.md) 开放标准。详细规则在仓库根 `rules/`，本文件以相对链接索引，任何工具均可按需 Read。

## 0. 动作→规则触发表

本仓规则分布在规则 / 技能文件里，下表动作发生即触发：先读对应规则，再动手。

| 要做的动作 | 动手前先读 |
|------|------|
| 新增页面或功能（选 `src` 还是 `src-new`） | [rules/architecture.md](rules/architecture.md)（双目录结构） |
| 命名文件、组件、变量、i18n key 或 CSS 类名 | [rules/naming.md](rules/naming.md) |
| 写或改 Vue 组件 | [rules/components.md](rules/components.md) |
| 写或改 TypeScript 代码 | [rules/typescript.md](rules/typescript.md) |
| 调接口、加 API 方法或用 Pinia | [rules/api-and-state.md](rules/api-and-state.md) |
| 写或改样式 | [rules/styling.md](rules/styling.md) |
| 改页面静态数据（`.content/` YAML） | [rules/architecture.md](rules/architecture.md)（YAML → bridge → 组件链路）与 `.content/<模块>/README.md` |
| 做 SEO/GEO 相关任务（TDK / JSON-LD / sitemap / robots / llms.txt / img-alt / 内链） | `rules/seo-geo/` 对应维度（同步产物，先看本文 §3.1 的同步机制） |
| 将组件里的硬编码静态数据提取为 yaml | [.agents/skills/frontmatter-data-extractor/SKILL.md](.agents/skills/frontmatter-data-extractor/SKILL.md) |
| 写或跑测试、改测试配置 | [.agents/skills/testing/SKILL.md](.agents/skills/testing/SKILL.md) |
| 提交代码、开分支、推送、提 PR | 纪律技能 `version-control-discipline`（必读；恢复方式见第 4 节「Skills」）＋ [rules/git.md](rules/git.md)（本仓特有：分支模型、MR 模板与禁止事项） |
| 写留存文字（文档、注释、提交信息、交付正文） | 纪律技能 `writing-discipline`（必读；恢复方式见第 4 节「Skills」） |
| 写对外正文（PR / issue 评论与描述、界面文案、给用户的说明） | 纪律技能 `plain-output`（必读；恢复方式见第 4 节「Skills」） |
| 给概念起名 / 改名、写协议串与工具名 | 纪律技能 `term-hygiene`（必读；恢复方式见第 4 节「Skills」） |

---

## 1. 项目速览

[openGauss 社区官网](https://opengauss.org/)，基于 **VitePress** 构建（Vue 3 + TypeScript）。
大部分页面纯静态渲染，少数模块（日历、CVE、搜索、筛选）依赖后端接口。

| 类别 | 选型 |
|------|------|
| 框架 | VitePress（`.md` 页面 + Vue 组件 + theme） |
| 语言 | TypeScript |
| 包管理器 | **pnpm**（`pnpm-workspace.yaml`） |
| UI 组件库 | `@opensig/opendesign` + `@opendesign-plus/*` + Element Plus（本地软链 `./opendesign`） |
| 状态管理 | Pinia |
| 国际化 | vue-i18n（`zh` / `en` 双语，文案必须同步） |
| HTTP | axios（`src*/api/api-*.ts`） |
| 样式 | SCSS + OpenDesign token（`--o-*` CSS 变量） |
| 测试 | Vitest（单测）+ Playwright（e2e） |
| 代码检查 | ESLint + Prettier |

### 常用命令

> **装依赖当前用 pnpm 10（现状说明，不是长期要求）**：依赖覆盖写在两处且有一条版本不一致——package.json 的 `pnpm.overrides`（js-cookie 3.0.7）与 pnpm-workspace.yaml 的 `overrides`（js-cookie 3.0.8）；pnpm 11 起只读后者，装依赖会因锁定文件与配置对不上而失败。想升级 pnpm 11：两处归一（以哪条 js-cookie 版本为准请核对后定）合进 pnpm-workspace.yaml、删掉 package.json 旧位置、重新安装生成锁定文件——属依赖配置决策。

| 命令 | 用途 |
|------|------|
| `pnpm install` | 安装依赖（会触发 `postinstall` 跑 `geo-specs:sync`，副作用与跳过方式见 §3.1；pnpm 版本现状见上方注） |
| `pnpm skills:install` | 按 [skills-lock.json](skills-lock.json) 恢复 skills-lock.json 里的技能到 `.agents/skills/`（需网络；来源与通道见第 4 节「Skills」） |
| `pnpm dev` | 启动开发服务器（VitePress） |
| `pnpm build` | 生产构建（先 `sync:blogs` 同步博客数据） |
| `pnpm build:geo` | 生产构建（排除博客/活动/新闻页） |
| `pnpm preview` | 预览构建产物 |
| `pnpm lint` / `pnpm fix` | ESLint 检查 / 修复（两者覆盖面不同：`fix` 只覆盖旧版 `src/`，`src-new` 的修复靠 `pnpm lint --fix` 或手动改） |
| `pnpm lint:components` | 对本地 `opendesign/` 组件库跑 ESLint |
| `pnpm sync:blogs` | 从外部博客源同步博客首页数据（`pnpm build` 会先跑它） |
| `pnpm test:unit` / `pnpm test:cov` | 单元测试 / 覆盖率（行为提示见第 5 节） |
| `pnpm test:contract` | 产物契约测试（先构建再检查产物，见第 5 节） |
| `pnpm test:e2e` | Playwright e2e（跑完自动打开报告页，前置与提示见第 5 节） |

> **装依赖的副作用**：`pnpm install` 会触发 `postinstall`（`pnpm geo-specs:sync`）——稀疏克隆外部规范仓 `main` 分支（只检出 `specs/` 与 `tools/html-tools/`）、覆盖式同步 `rules/seo-geo/` 与技能文件，并把工具装进用户级全局目录 `~/.seo-geo/`（离线 / CI 环境可用环境变量跳过，详见 3.1）。

> **跑 `pnpm build` 前先看这两条**（均为脚本行为实测）：
> 1. 构建命令的第一步是 `git fetch --unshallow`，只在浅克隆上有意义——完整克隆（普通 `git clone` 得到的）跑这步会直接报错「on a complete repository does not make sense」，构建链停在那。完整克隆上不需要展开历史，可直接跑后两步（`pnpm sync:blogs && vitepress build app`）。
> 2. `sync:blogs` 按外部博客源重写两个被 git 跟踪的文件（`app/zh/blogs/index.md`、`app/en/blogs/index.md`，博客首页数据）；`.geo/sitemap-records.json`（sitemap 记录）则由随后的 vitepress 构建里配置的 sitemap 插件写出。构建后 `git status` 会看到这三个文件变脏——属数据重排产物，提交前先核对差异，不要把无心的重排混进功能提交。

---

## 2. 目录结构

```
openGauss-website/
├── .geo/
│   ├── tdks/                         # SEO：按路径查找的 TDK 配置项（title/description/keywords，页面的标题、描述与关键词元信息；/{zh,en}/path/to/page/index.json）
│   ├── jsonld/                       # SEO：按路径查找的JSON-LD配置项（/{zh,en}/path/to/page/index.json）
│   └── sitemap-records.json          # sitemap 记录（构建时由 vitepress 构建里配置的 sitemap 插件写出）
├── .content/                        # 页面静态数据源（YAML，11 个模块目录；YAML → bridge → 组件链路见 rules/architecture.md）
├── opendesign/                      # 本地 OpenDesign 组件库（路径别名 `opendesign` 指向此）
├── app/
│   ├── zh/ , en/                    # md 页面（双语镜像）
│   ├── vite.config.ts               # Vite 配置（构建期别名、插件）
│   └── .vitepress/
│       ├── config.ts                # 入口配置 + transformPageData（SEO/TDK 注入钩子）
│       ├── public/                  # 静态资源（robots.txt、404 页等，不参与打包编译）
│       ├── sitemap-priority.ts      # sitemap 优先级配置（按路径匹配的 PRIORITY_MAP，构建时由 config.ts 引用）
│       ├── scripts/                 # 构建期脚本（md 正文清洗、TDK schema 生成、空实践页过滤，由 config.ts 引用）
│       ├── src/                     # 旧版源码（兼容，禁止新增引用）
│       │   ├── api/ assets/ components/ data/ i18n/ layouts/ shared/ stores/ views/
│       │   └── ...（App.vue、NotFound.vue 等）
│       └── src-new/                 # 新版源码（所有新功能必须用此路径）
│           ├── api/ assets/ components/ composables/ data/ i18n/ layouts/ shared/ stores/ utils/ views/
│           ├── @types/              # 类型定义
│           └── tokens/              # 设计 token 包
├── .agents/                         # AI 技能（Skills，按需 Read；本仓唯一技能目录）
│   └── skills/
│       ├── frontmatter-data-extractor/  # 将硬编码静态配置数据提取为 .content/ 下的 yaml（入 git）
│       ├── testing/                     # 测试规范全文（入 git）
│       └── <skills-lock.json 登记的技能>/  # 外部技能，pnpm skills:install 恢复（不入 git）
├── tests/
│   ├── unit/                        # Vitest 单元测试（vitest.config.ts 只收集 tests/unit/**）
│   ├── contract/                    # Vitest 产物契约测试（vitest.contract.config.ts，先 pnpm build）
│   ├── helpers/                     # 测试辅助（contract 层静态服务）
│   └── e2e/                         # Playwright e2e 用例
├── scripts/                         # sync:blogs 博客同步 / geo 规范同步 / llms.txt 生成
├── rules/                           # 代码规范（工具无关，本文件索引）
│   └── seo-geo/                     # SEO/GEO 各维度规范与配套 skills（同步生成物，不入 git、克隆后不存在；skills 落 seo-geo/skills/，先跑 pnpm geo-specs:sync 生成，见 §3.1）
└── AGENTS.md                        # 本文件
```

### 路径别名

| 别名 | 实际路径 | 用途 |
|------|---------|------|
| `~@/` | `app/.vitepress/src-new/` | 新版（推荐，所有新功能） |
| `@/` | `app/.vitepress/src/` | 旧版（兼容，禁止新增引用） |
| `opendesign` | `./opendesign` | 本地 OpenDesign 组件库 |

---

## 3. SEO/GEO 机制

SEO/GEO 各维度**规范与配套 skill 统一来源于规范仓库 [opensourceways/daily-check-workflow](https://github.com/opensourceways/daily-check-workflow) `main` 分支的 `specs/` 目录**（2026-12 上游布局重构后原 `specifications` 分支已冻结废弃，规范收编至 `specs/`、html-tools 收编至 `tools/html-tools/`），通过脚本同步进本仓库；禁止另行维护本地副本或凭记忆改规范。做 robots.txt / llms.txt / sitemap / JSON-LD / TDK / a 标签 / 标签结构 / img-alt / 内链 / HTML 语义化相关任务前，先同步，再按 `rules/seo-geo/` 对应维度执行。

> 页面 title 实现细节：网站首页的 title 固定为中文（`/zh/`） -> `openGauss社区官网 | 企业级开源多模数据库`，英文（`/en/`） -> `openGauss Community Website | Enterprise-Grade Open-Source Multi-Model Database`，其他页面的 title 按 `页面主题 | 模块 or 补充说明 | openGauss社区（openGauss Community）` 的格式设置。

### 3.1 同步脚本

| 命令 | 说明 |
|------|------|
| `pnpm geo-specs:sync` | 运行 [scripts/sync-seo-geo-specs.js](./scripts/sync-seo-geo-specs.js)：按上游 `specs/README.md` 的方式稀疏克隆 `main` 分支（只检出 `specs/`，同步工具时加 `tools/html-tools/`）→ 覆盖式同步规范与 skills + html-tools 全局工具（幂等，可重复执行）；已接入 `postinstall`，`pnpm install` 时自动跑 |
| `pnpm geo-specs:sync -- --disable-sync-tools` | 只同步规范/skills，跳过 html-tools 全局工具同步与安装（`CI=true` 时整脚本本就跳过） |

落点规则：

- **规范文档**：上游 `specs/{NN-name}/specification.md`（规范）与 `specs/{NN-name}/implementation.md`（构建时落地实现方式）→ 复制到 `rules/seo-geo/{NN-name}/`（目录不存在则新建）
- **skills**：上游 `specs/` 各维度 `skills/`（兼容单数 `skill/`）下含 `SKILL.md` 的目录 → 复制到 `rules/seo-geo/skills/`（固定落点，与规范文档同根，随 `rules/seo-geo/` 整目录不入 git）；skill 目录名取 `SKILL.md` frontmatter 的 `name`。不落 `.agents/skills/`：该目录由 skills-lock.json 与 `pnpm skills:install`（skills CLI）管理，本脚本的覆盖式同步混入后会冲掉 CLI 管理的内容
- **html-tools**：上游 `main` 分支 `tools/html-tools/`（`to-md-snapshot` / `calc-content-fit` 脚本包，fix-tdk 等 skill 的运行时工具）→ 复制到用户级全局目录 `~/.seo-geo/html-tools`（跨项目共享，保留已装 node_modules），随后 `pnpm install` 并 `pnpm add -g` 注册全局命令；各步失败仅 warn

环境变量：

| 变量 | 作用 |
|------|------|
| `SEO_GEO_SPECS_REPO` / `SEO_GEO_SPECS_REF` | 覆盖仓库地址 / 分支（默认 daily-check-workflow / `main`） |
| `SEO_GEO_TOOLS_DIR` | 覆盖 html-tools 全局工具目录（默认 `~/.seo-geo/html-tools`） |
| `SEO_GEO_SYNC_SKIP=1` 或 `CI=true` | 跳过同步（CI / 离线环境） |
| `SEO_GEO_SYNC_STRICT=1` | 失败时退出码 1（默认 graceful，仅 warn 不阻塞 install/dev） |

### 3.2 维度目录索引（`rules/seo-geo/`）

> 本目录是同步生成物，不入 git、克隆后不存在——先跑 `pnpm geo-specs:sync` 再按维度执行（同步机制见 3.1）。各维度配套 skill 落在本目录的 `skills/` 下（如 `rules/seo-geo/skills/fix-tdk/`），同样不入 git。

| 维度 | 内容 |
|------|------|
| 01-robots-txt | robots.txt 规范 |
| 02-llms-txt | llms.txt / llms-full.txt 规范（附 `llms-txt-deploy` skill） |
| 03-sitemap | sitemap 规范 + VitePress/Nuxt 构建时生成实现 |
| 04-json-ld | JSON-LD 规范 + 构建时注入实现 |
| 05-tdk | TDK 规范 + 构建时注入实现（附 `fix-tdk` skill） |
| 06-a-tag-semantics | `<a>` 标签语义化规范 |
| 07-tag-structure-semantics | 标签结构语义化规范 |
| 08-image-alt | img alt 规范（附 `img-alt-fix` skill） |
| 09-internal-link | 内链规范（附内链分析 skill） |

上游后续新增的维度/skill 由 `pnpm geo-specs:sync` 自动带入，以实际同步输出为准。

### 3.3 TDK / 结构化数据 / sitemap lastmod 数据注入机制

本项目 `.geo/` 目录（TDK / JSON-LD / last-modified）是构建时注入的数据源：注入机制为 `app/.vitepress/config.ts` 的 `transformPageData` + Vite 插件，具体参考 `rules/seo-geo/` 中 `04-json-ld`、`05-tdk` 等维度的 specification.md 。

### 3.4 llms.txt / llms-full.txt

llms.txt由脚本 `scripts/generate-llms-txt.js` 生成，由 `package.json` 的 `scripts.postbuild` 调用

llms-full.txt由脚本 `app/.vitepress/config.ts` 的 `buildEnd` 钩子调用 `generateLLMsFull` 在构建结束自动生成

---

## 4. 代码规范（必读）

详细规则放在仓库根 `rules/`，按需 Read：

| 规范领域 | 文件 |
|---------|------|
| 命名约定 | [rules/naming.md](rules/naming.md) |
| 组件规范 | [rules/components.md](rules/components.md) |
| TypeScript 规范 | [rules/typescript.md](rules/typescript.md) |
| API 与状态 | [rules/api-and-state.md](rules/api-and-state.md) |
| 样式规范 | [rules/styling.md](rules/styling.md) |
| 架构规范 | [rules/architecture.md](rules/architecture.md) |
| Git 工作流 | [rules/git.md](rules/git.md) |

### Skills（AI 技能，按需 Read）

技能目录只有一个 `.agents/skills/`；技能分三类，各走各的通道：

| 类别 | 内容 | 来源 | 入 git | 获取方式 |
|------|------|------|--------|----------|
| 自建技能 | 仓内维护的技能文档 | 本仓维护 | ✅ | 克隆即得，直接维护 |
| 外部技能 | skills CLI 管理的技能（来源与 hash 见 [skills-lock.json](skills-lock.json)） | 各自的源仓（见 lock） | ❌ | 克隆后跑一次 `pnpm skills:install` 恢复（需网络） |
| SEO/GEO 维度技能 | SEO/GEO 维度配套技能 | 规范仓库 daily-check-workflow `main` 分支的 `specs/` 目录 | ❌ | `pnpm geo-specs:sync` 带入 `rules/seo-geo/skills/`（见 §3.1） |

**外部技能**：由 [skills-lock.json](skills-lock.json) 逐条登记源仓与 commit，用 skills CLI 管理——新增外部技能用 `npx -y skills@latest add <源>`，已登记的更新用 `npx -y skills@latest update -p -y`；两者都写回 lock，变更随提交入库。克隆后跑一次 `pnpm skills:install` 按 lock 校验内容 hash 后恢复到 `.agents/skills/`（需网络）。未恢复时技能不在场——恢复不了就如实说明判据未在场，不凭记忆代替判据（git 写动作本就须用户授权）。

**自建技能明细**：

| 技能 | 文件 | 触发场景 |
|------|------|---------|
| frontmatter-data-extractor | [.agents/skills/frontmatter-data-extractor/SKILL.md](.agents/skills/frontmatter-data-extractor/SKILL.md) | 将 Vue 组件 / TS 数据文件中硬编码的静态配置型数据（文案、链接、图片路径、轮播实体等）提取为 `.content/` 下的 yaml；触发词："提取数据到 yaml"、"把数据转到 .content"、"数据外置"、"yaml 数据化"、"把页面数据提取到 yaml 里" |
| testing | [.agents/skills/testing/SKILL.md](.agents/skills/testing/SKILL.md) | 本仓测试规范全文：怎么跑单测与 e2e、新用例放哪、期望值怎么写、测试红了怎么排查、整层用例被清空的风险与查法；触发词："写测试"、"加用例"、"测试怎么跑"、"测试红了"、"跑 e2e" |

### 红线（最高频踩坑）

1. **新功能只用 `~@/` 别名**（`@/` 是旧版兼容路径，禁止新增引用）。
2. **优先用 OpenDesign / Element Plus 组件**，存在对应组件的场景禁止用原生 HTML 替代；覆盖样式用 `:deep()`。
3. **Vue API 必须显式 import**（VitePress 无自动注入）：`import { ref, computed } from 'vue'`。
4. **API 调用必须 `try/catch` + `loading`**；接口方法集中在 `api/api-*.ts` 并带 JSDoc。
5. **样式用 CSS 变量**（`var(--o-*)`），禁止硬编码颜色 / 断点；禁止 `!important`、禁止 SCSS 嵌套 > 3 层。
6. **SSR 安全**：`window` / `document` 只能在 `onMounted` 内访问。
7. **i18n 双语同步**：改文案必须同时改 zh / en。
8. **类型命名约定**：`XxxItemT` / `XxxListT` / `XxxDetailT` / `XxxQueryT`。
9. **数据源定位**：页面静态数据源位于 `.content/` 目录下的 YAML 文件，经 `src-new/data/<模块>/content-bridge.ts` 映射到组件；修改数据字段须先改 YAML 源，再同步改 bridge 映射，不要将 bridge 或组件内硬编码误认为数据源头（详见 [rules/architecture.md](rules/architecture.md)）。

---

## 5. 测试（Vitest + Playwright）

| 命令 | 说明 |
|------|------|
| `pnpm test:unit` | 跑全部单元测试（`tests/unit/**`）。**交互终端里会进入 watch 模式**（保存即重跑）；一次性跑完退出用 `pnpm exec vitest run`。AI 会话、CI、脚本等非交互环境会被 vitest 自动只跑一遍（环境探测直接关监听），不会卡住 |
| `pnpm test:cov` | 同上，另出覆盖率报告（`coverage/`，已被 git 忽略） |
| `pnpm test:e2e` | Playwright 浏览器测试（`tests/e2e/`），**结束后自动打开报告页**。前置：另一终端先起 `pnpm dev`（用例访问 localhost:5173）；浏览器未装时先 `pnpm exec playwright install` |
| `pnpm test:contract` | **先 `pnpm build` 再跑**产物契约测试（`tests/contract/`，独立配置 `vitest.contract.config.ts`）：检查构建产物的 TDK 注入与站内链接可达，零浏览器；构建耗时分钟级 |

- 单测只收集 `tests/unit/**`（`vitest.config.ts` 的 `include`），产物契约在 `tests/contract/`（独立配置 `vitest.contract.config.ts`），e2e 用例在 `tests/e2e/`——**新用例文件放错目录不会被跑到**。
- **三类测试各守什么**：单测（`test:unit`）验源码与数据逻辑；e2e（`test:e2e`）在 dev server 上守用户交互旅程；产物契约（`test:contract`）验构建产物——页面 TDK 是否真注入、站内链接是否真实落地——只有构建后才能验，e2e 跑在 dev 态替代不了它，contract 也不替代 e2e。
- **写测试前先读 [.agents/skills/testing/SKILL.md](.agents/skills/testing/SKILL.md)**：新用例放哪、期望值怎么写、失败怎么排查，全文在那里。
- **红线**：不删用例来"修复"失败；改了被测代码/数据，同步改对应用例；存量失败如实报告，不顺手改业务断言。
- **一组用例被删光时会静默通过吗？**不会：三层入口各自只收集自己的目录，任一层清零时该层命令直接报错退出（vitest 提示 No test files found，playwright 提示 No tests found，均实测行为），别在配置里加"零用例也算过"的开关把防线关掉。注意：`vitest`（不带 `--config`）只跑单测层——产物契约必须显式跑 `pnpm test:contract`，别以为全量跑过了。另有 `tests/unit/test-infra.test.ts` 守卫用例钉住三层用例数各 ≥1、四条命令在场、文档引用的技能文件存在，随 `pnpm test:unit` 常跑；跑完留意输出的 Test Files 数与该层目录下实际文件数对得上，才说明没有整层被漏跑。

---

## 6. 分支与环境

- **交付分支**：`v2`——本仓默认分支，也是 PR 的目标分支。功能开发从 `v2` 切分支（命名 `feature/<主题>` / `fix/<主题>`，分支策略全文见 [rules/git.md](rules/git.md)），改完提 PR 合回 `v2`；禁止直接向 `v2` 推送。
- **包管理器**：**pnpm**（锁文件 `pnpm-lock.yaml`，`pnpm-workspace.yaml` 含依赖覆盖）。装依赖与跑命令统一用 pnpm；`npm install` / `yarn` 会另成一套依赖状态，与锁文件脱钩。当前实际使用 pnpm 10，升级 pnpm 11 前的注意事项见第 1 节命令表上方的现状说明。
- **git hooks**：现状是仓内没有任何 git hook 在拦截——`package.json` 的 `prepare` 脚本会执行 `husky install`，但 `.husky/` 下只有 husky 的内部目录、没有 hook 脚本，`git commit` 不会被自动拦截。所以提交前的 lint / 测试 / 构建检查需自觉执行（见下方「提交前检查」）。将来要加自动拦截时，在 `.husky/` 下补对应 hook 脚本即可。

---

## 7. 提交前检查

- [ ] `pnpm lint` 无 error（仓内没有配置 git hooks，不会自动拦截，需提交前自查）
- [ ] `pnpm test:unit` 跑完出结果（存量红按第 5 节红线处置，不删用例）
- [ ] `pnpm build` 构建无报错
- [ ] zh / en 双语页面均已验证（涉及 i18n 时）
- [ ] 无 `console.log` / `debugger` 残留
- [ ] commit 信息过纪律技能 `version-control-discipline` 判据（格式与正确性，恢复方式见第 4 节「Skills」）；每个 PR 用 `git rebase -i` 压成单 commit
- [ ] PR 目标分支为 `v2`（分支约定见「分支与环境」）
