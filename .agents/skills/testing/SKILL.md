---
name: testing
version: "1.0.0"
description: '本仓测试规范全文：单元测试（Vitest，tests/unit/）、产物契约测试（Vitest，tests/contract/，先构建）与浏览器测试（Playwright，tests/e2e/）怎么跑、新用例放哪、期望值怎么写、测试红了怎么排查、整层用例被清空的风险与查法。AGENTS.md 只留入口与红线，细节以本文件为准。触发词："写测试"、"加用例"、"测试怎么跑"、"测试红了"、"测试失败排查"、"跑单测"、"跑契约测试"、"跑 e2e"。'
license: Mulan PSL v2
---

# 测试（Vitest + Playwright）

本仓分三层测试：**单元测试**（Vitest，跑 `tests/unit/**`）、**产物契约测试**（Vitest，跑 `tests/contract/**`，先 `pnpm build`）与**浏览器测试**（Playwright，跑 `tests/e2e/`）。三层各有独立命令，互不覆盖、互不替代（分工见「新用例放哪」）。

## 怎么跑

| 命令 | 说明 |
|------|------|
| `pnpm test:unit` | 跑全部单元测试。**交互终端里会进入 watch 模式**（保存文件即重跑，按 q 退出）；要一次性跑完退出用 `pnpm exec vitest run`。AI 会话、CI、脚本等非交互环境会被 vitest 自动只跑一遍（环境探测直接关监听），不会卡住 |
| `pnpm test:cov` | 单元测试 + 覆盖率（报告落 `coverage/`，已被 git 忽略）；一次性跑完用 `pnpm exec vitest run --coverage` |
| `pnpm test:contract` | **先 `pnpm build`（分钟级）再跑产物契约测试**（`tests/contract/`，零浏览器）；产物目录缺失时直接报错提示先构建，不会静默跳过 |
| `pnpm test:e2e` | Playwright 浏览器测试，**结束后自动打开报告页**（`playwright show-report`）。前置：先在另一个终端起 `pnpm dev`（用例访问 localhost:5173）；浏览器未装时先 `pnpm exec playwright install` |

单元测试只收集 `tests/unit/**`（`vitest.config.ts` 的 `include`），产物契约只收集 `tests/contract/**`（`vitest.contract.config.ts`）——**新用例文件放在别的目录不会被跑到**，这是最容易丢一层防护的口子。

## 新用例放哪

- 单元测试放 `tests/unit/`，按被测对象组织子目录（`config/`、`data/`、`components/`、`views/` 等），文件名写清被测对象（如 `tests/unit/data/member/sort.test.ts` 对应 `app/.vitepress/src-new/data/member/sort.ts`）。改被测对象时能顺着目录找到对应用例。
- 产物契约测试放 `tests/contract/`，一个被守护的产物面一个文件（现有形态：`homepage.test.ts` 守首页的 TDK 注入——TDK 即页面的标题、描述与关键词元信息——与站内链接可达）。
- 浏览器测试放 `tests/e2e/`，一个用户旅程一个 spec（现有形态：`01-themeSwitch.spec.ts` 等）。

三类各守什么：单测验**源码与数据逻辑**（改完立刻验，秒级）；产物契约验**构建产物**（页面 TDK 是否真注入、链接是否落地，只有构建后才能验）；e2e 守**用户交互旅程**（跑在 dev server 上，不碰产物）。e2e 替代不了产物契约，反之亦然。

## 产物契约用例怎么写（contract 层）

样板：`tests/contract/homepage.test.ts`（可直接抄改）。要点：

- **零浏览器**：用例只做 fetch 与文件读取，跑在 node 环境；产物由 `tests/helpers/` 的 globalSetup 起零依赖静态服务托管（`app/.vitepress/dist`），用例侧 `inject('contractBaseUrl')` 取服务地址。
- **期望值取独立真源**：断言页面 TDK 时直接读 `.geo/tdks/` 配置文件算出期望，不从产物抄——「配置改了而产物没跟上」才会在这里红，从产物抄期望则永远绿。
- **产物缺失不静默**：目录不存在时 globalSetup 直接报错（提示先跑 `pnpm build`）；用例里 fetch 非 200 同样直接红。
- **链接原样 fetch，不要二次 URL 编码**：产物 href 里的 `%20` 再编码会变 `%2520`，制造不存在的假 404；裸空格与非 ASCII 交给 fetch 自动处理。

## 期望值怎么写

- **期望值从独立真源取**：断言数据/配置内容时直接读源文件（YAML / JSON / md frontmatter）算出期望，不从渲染结果抄。这样「配置改了而页面没跟上」会先在测试里红，而不是上线后才发现。
- 断言要能自证：写「应为 X」时，X 的依据是源文件或明确的历史提交，不是肉眼印象。
- 评审发现的可断言缺陷，修复合入时补一条对应回归用例（先让缺陷红、修完绿）。

## 测试红了怎么排查

先分清是哪一类红，处置不同：

1. **用例自身错了**（引用的文件改名/移动、断言写法过期）：改用例，跟随被测对象现状。
2. **业务确实变了**（文案、数据版本前移）：改期望值前先 `git log` 被测文件确认变更是有意的，顺手把用例对齐；拿不准就如实报告交维护者裁决。
3. **环境缺东西**（浏览器未装、dev server 没起）：补环境，不改代码。

**纪律**：不删用例来「修复」失败；存量红如实报告进 PR 描述，不顺手改业务断言（怎么处置由维护者裁决）。

## 整层用例被清空的风险与查法

本仓三条 vitest/e2e 入口各自只收集自己的目录，一组用例清零时**默认会报错而不是静默通过**（vitest 零匹配提示 No test files found 并退出 1；playwright 零匹配报 No tests found，均为实测行为）。三个注意点：

- 别在 vitest 配置里加 `passWithNoTests` 之类的「零用例也算过」开关——那会把这道天然防线关掉。
- `vitest` / `vitest --coverage`（不带 `--config`）只跑单测层——产物契约必须显式跑 `pnpm test:contract`，别把单测绿当成全量绿。
- `tests/unit/test-infra.test.ts` 有守卫用例：三层用例文件数各 ≥1、四条测试命令还在、配置声明的依赖在场、文档引用的技能文件存在，随 `pnpm test:unit` 常跑。改测试跑法（命令值、目录、文档引用）时，守卫、AGENTS.md 第 5 节、本文件三处同步改。
- 跑完测试留意输出的 Test Files 数量，与该层目录下实际文件数对得上，才说明没有整层被漏跑。

## 踩坑记录

- **vitest 2 在 jsdom 环境会把 `node:url` 等 Node 内置模块替换成空实现**：`fileURLToPath is not a function`、整文件收集失败（曾有 65/74 个文件跑不起来）。升 vitest 5 后自愈——遇到同类大面积收集失败先怀疑版本，不是逐个改用例。
- **vitest 5 起 `vi.mock` 必须在文件顶层调用**：放在 describe/it 里直接报错，不是降级警告。本仓唯一使用点在 `tests/unit/hooks/useWindowScroll.test.ts`（已顶层）。
- `@types/node 20.5.9` 低于 vitest 5 的 peer 要求（^22 || >=24），装依赖时有警告，实测不影响运行；升 @types/node 波及面大，动它前单独评估。
- **`pnpm build` 首步 `git fetch --unshallow` 在完整克隆上报错**（浅克隆才有意义）：完整克隆上要跑后两步的等效链（`pnpm sync:blogs && vitepress build app`）；`test:contract` 全链因此未在本机整跑过，两段分别实测均过，合码前建议干净环境整跑一次。
- **`sync:blogs` 会重写跟踪文件**（`app/{zh,en}/blogs/index.md`、`.geo/sitemap-records.json`）：跑过 build 的机器上 git status 会脏，提交前核对差异，勿夹带数据重排产物。

## 范围说明

本仓不设覆盖率要求与追踪（覆盖多少由开发中渐进决定）；本文件只管「测试存在、可发现、可执行、失败了能分清责任」。
