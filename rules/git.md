# Git 工作流规范

> 提交信息格式（Conventional、type 枚举 11 种、中文摘要）、提交正确性与高危命令红线单源在纪律技能 version-control-discipline（`.agents/skills/`，克隆后 `pnpm skills:install` 恢复；触发表见 [AGENTS.md](../AGENTS.md) 第 0 节）。本文只收本仓特有约定。

## Scope 取值（本仓约定）

使用模块名：`sig`、`home`、`search`、`news`、`blog`、`download`、`security`、`header`、`footer`、`geo` 等。

## 合并提交形态（平台实际形态）

本仓上游的 PR 合并提交带平台 PR 号，是真实形态：

```bash
!1881 fix(showcase): 补建 10 条纯外链案例的 md 页，恢复重构前案例数据总量
!3093 英文README文档翻译回稿合入
```

## 分支策略

```plaintext
v2              # 主分支（与生产环境一致，通过 PR/MR 合并）
feature/xxx     # 功能开发分支（从 v2 分出）
fix/xxx         # Bug 修复分支
hotfix/xxx      # 紧急修复（从 v2 分出，修复后合回 v2）
```

### 分支命名规范

```bash
feature/sig-detail-page        # 新功能
fix/search-pagination-bug      # Bug 修复
refactor/geo-directory         # 重构
hotfix/header-broken-link      # 紧急修复
```

---

## 提交前检查流程

```bash
# 1. 暂存变更文件
git add app/.vitepress/src-new/views/sig/SigDetail.vue

# 2. ESLint 检查
pnpm lint

# 3. 确认无报错后提交
git commit -m "feat(sig): 新增 SIG 详情页会议列表"
```

---

## Pull Request / Merge Request 规范

标题判据与提交信息同源（version-control-discipline）；描述按本仓模板：

```markdown
## 变更内容

简要描述本次 MR 的改动。

## 变更类型

- [ ] 新功能
- [ ] Bug 修复
- [ ] 代码重构
- [ ] 文档更新
- [ ] 样式调整
- [ ] SEO/GEO 配置

## 测试

- [ ] 本地 `pnpm dev` 验证通过
- [ ] `pnpm build` 构建无报错
- [ ] `pnpm lint` 检查通过
- [ ] zh/en 双语页面均已验证

## 相关 Issue

Closes #xxx
```

---

## 禁止事项（本仓特有）

- 禁止在 commit 中包含 `console.log` / `debugger`
- 禁止提交构建产物（`app/.vitepress/dist/`、`node_modules/`）
- 禁止提交敏感信息（密钥、token、密码）
- 禁止提交 `.env`、`.env.local` 等环境变量文件
- 禁止提交 `last-modified.json`（已加入 .gitignore）

（直推 `v2`、`git push --force` 等高危红线由纪律技能 version-control-discipline 判定。）
