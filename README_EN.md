# openGauss-website

Source code repository of the [openGauss community official website](https://opengauss.org/en/), built with VitePress (Vue 3 + TypeScript). Most of its pages are rendered with static files, while a few function modules (calendar, CVE, search, and filtering) require backend deployment.

> **Scope of this English edition**: coding conventions and other specification texts live in the [rules/](rules/) directory (in Chinese) and are not translated here. This page covers the operational basics: quick start, commands, structure, contribution workflow, and where to find documents. See [README.md](README.md) for the Chinese edition.

## Quick Start

Prerequisites:

- pnpm as the package manager

Install dependencies (`pnpm install` triggers `postinstall`, which syncs SEO/GEO specifications and per-dimension companion skills from an upstream repository into `rules/seo-geo/` (skills land in `rules/seo-geo/skills/`); offline / CI environments can skip this via environment variables, see Section 3.1 of [AGENTS.md](AGENTS.md)):

```shell
pnpm install
```

The discipline skills (organising rules for writing, terminology and git actions) are not tracked in git; run `pnpm skills:install` once after cloning to restore them (sources and channels: Section 4 “Skills” of [AGENTS.md](AGENTS.md)):

```shell
pnpm skills:install
```

Start the development server:

```shell
pnpm dev
```

Production build (blog data is synced from an external source before building; on a full clone the first step of this command fails on `git fetch --unshallow` — run the remaining two steps directly instead, see Section 1 of [AGENTS.md](AGENTS.md)):

```shell
pnpm build
```

## Common Commands

| Command | Purpose |
|------|------|
| `pnpm dev` | Start the development server |
| `pnpm build` | Production build (blogs synced first) |
| `pnpm build:geo` | Production build (excludes blogs/events/news pages) |
| `pnpm preview` | Preview the build output |
| `pnpm lint` / `pnpm fix` | ESLint check / auto-fix (`fix` only covers the legacy `src/` directory; for `src-new`, run `pnpm lint --fix` or fix manually) |
| `pnpm lint:components` | ESLint on the local `opendesign/` component library |
| `pnpm test:unit` / `pnpm test:cov` | Unit tests / coverage |
| `pnpm test:contract` | Contract tests on the build output (build first) |
| `pnpm test:e2e` | Playwright end-to-end tests |
| `pnpm sync:blogs` | Sync blog data from the external blog source |
| `pnpm skills:install` | Restore the four discipline skills into `.agents/skills/` per skills-lock.json |
| `pnpm geo-specs:sync` | Sync SEO/GEO specifications and companion skills (runs automatically on `pnpm install`) |

Commands are defined in the `scripts` field of `package.json`; prerequisites and behavior notes for the test commands are in Section 5 of [AGENTS.md](AGENTS.md).

## Directory Structure

```text
app
  ├─ zh / en            # Markdown pages in Chinese / English (mirrored)
  ├─ vite.config.ts     # Vite configuration
  └─ .vitepress
    ├─ config.ts        # Entry config + SEO/TDK injection hooks
    ├─ public           # Static assets, not involved in bundling
    ├─ src              # Legacy source (alias @/, maintenance only, no new references)
    │   └─ api/ assets/ components/ data/ i18n/ layouts/ shared/ stores/ views/ ...
    └─ src-new          # New source (alias ~@/, all new features go here)
        └─ api/ @types/ assets/ components/ composables/ data/ i18n/ layouts/ shared/ stores/ tokens/ utils/ views/
tests                   # Unit tests (unit/), contract tests (contract/), e2e specs (e2e/) and helpers (helpers/)
scripts                 # Blog sync, SEO/GEO spec sync, llms.txt generation
.content                # Static page data source (YAML, 11 module directories; see rules/architecture.md)
.geo                    # TDK / JSON-LD / sitemap records (injected at build time)
opendesign              # Local OpenDesign component library (path alias opendesign)
rules                   # Coding conventions (indexed in the section below)
```

## Contributions

1. Fork this repository.
2. Create a branch from `v2` (naming: `feature/xxx` / `fix/xxx`; see the branch strategy in [rules/git.md](rules/git.md)).
3. Commit code (message format: `type(scope): description`, see [rules/git.md](rules/git.md)).
4. Create a pull request targeting the `v2` branch.

Note: Merge commits with `git rebase -i` so that each PR contains a single commit. The repository does not configure git hooks, so `git commit` is not automatically intercepted; run the ESLint check (`pnpm lint`) before committing. For the full checklist, see "Pre-commit checks" in [AGENTS.md](AGENTS.md).

## Specifications

Naming, components, TypeScript, API and state management, styling, architecture, and Git workflow conventions live in the [rules/](rules/) directory (in Chinese). That directory is the single source of these conventions; this README does not restate them.

## More Documents

- Working guide for AI coding tools: [AGENTS.md](AGENTS.md) (project overview, common commands, SEO/GEO mechanisms, branches and environment, pre-commit checks)
- Data format notes for each content module: `.content/<module>/README.md`
- Testing conventions: [.agents/skills/testing/SKILL.md](.agents/skills/testing/SKILL.md)

### Get Help

- IRC: #opengauss-infra
- Email: infra@opengauss.org
