# Cube

Cube installs a team of specialist agents, gated workflows, and TypeScript rules into a repository. Your coding agent does the work. Cube gives it the roles, the order of work, and the rules.

One source of content is rendered for Cursor, Claude Code, Codex, and any agent that reads `AGENTS.md`.

## What you get

Twenty specialists, from product and architecture through frontend, backend, test, review, and release. Twenty-two workflows. Each phase stops and waits for your approval before the next one starts.

A new application follows this path:

1. `/discover` turns the idea into a vision and a backlog.
2. `/architecture` records the system design and the expensive decisions.
3. `/roadmap` orders the features.
4. `/init` scaffolds the TypeScript app, the tooling, and CI.
5. `/feature` builds one roadmap item and opens a pull request.
6. `/deploy` and `/release` ship it.

`/feature` plans, specifies, designs, builds on `feat/<id>-<slug>`, tests, reviews, and opens the pull request. The specification uses Given/When/Then, and the tester maps each criterion to a test.

## Install and run

Cube requires Node.js 20 or newer. The npm package is `cube-factory`. The command it installs is `cube`.

```bash
npx cube-factory init
```

Or install it once:

```bash
npm install -g cube-factory
cube init
```

To run Cube from this repository:

```bash
pnpm install
pnpm build
node dist/cli.js --help
```

Inside a TypeScript repository:

```bash
node /path/to/cube/dist/cli.js init
```

`init` detects the package manager, the forge, and the stack (Next.js, a Node API, Expo, or Turborepo). It asks which coding agents to install for. Pass `--yes` to accept the detected defaults:

```bash
cube init --yes --targets cursor,claude-code,codex,agents-md --profiles nextjs
```

After you change `cube.config.json`, or after you pull a newer Cube:

```bash
cube sync
```

`sync` regenerates Cube files and keeps a file you have edited. `cube sync --force` overwrites those edits.

```bash
cube doctor
```

`doctor` checks that the install is complete and that `tsconfig.json` enables `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, and `noFallthroughCasesInSwitch`.

The unscoped npm name `cube` belongs to another package, so Cube is published as `cube-factory`. After install, the command is still `cube`.

## Where the files go

| Target | What Cube writes |
| --- | --- |
| Cursor | `.cursor/rules/*.mdc`, `.cursor/commands/*.md`, `.cursor/agents/*.md` |
| Claude Code | a `CLAUDE.md` block, `.claude/agents/*.md`, `.claude/skills/*/SKILL.md`, and `.claude/commands/*.md` |
| Codex | an `AGENTS.md` block and `.agents/skills/*/SKILL.md`. Run a workflow with `$feature` |
| Other agents | an `AGENTS.md` block that points at `.cube/commands` and `.cube/agents` |

The canonical copy for every target is `.cube/`. `AGENTS.md` and `CLAUDE.md` are updated only between `<!-- cube:start -->` and `<!-- cube:end -->`.

Claude Code and Codex no longer treat a custom slash command as a separate format. Cube writes a skill, which those tools invoke as `/feature` or `$feature`. Claude Code also receives `.claude/commands/` so an older install keeps the same command names.

Workflow notes are written under `docs/product/`, `docs/architecture/`, `docs/features/<id>-<slug>/`, `docs/operations/<id>-<slug>/`, and `docs/workflows/<id>-<slug>/`.

## Commands

| Command | What it does |
| --- | --- |
| `/discover` | Vision, people, stories, and a backlog |
| `/architecture` | System design, data model, and decision records |
| `/roadmap` | Milestones and the order of features |
| `/onboard` | Map an existing repository |
| `/init` | Scaffold, tooling, and CI |
| `/design-system` | Tokens and shared components |
| `/feature` | One feature, from plan through pull request |
| `/spec` | The specification only |
| `/api` | The contract before implementation |
| `/migrate` | A schema change with a tested rollback |
| `/refactor` | A behaviour-preserving restructure |
| `/test` | Tests for behaviour that already exists |
| `/docs` | Documentation that matches the code |
| `/review` | Review a branch or pull request |
| `/audit` | Security, accessibility, and performance |
| `/perf` | Measure, fix, and prove |
| `/deploy` | Environments, pipeline, and a runbook |
| `/release` | Release checks, notes, and the tag |
| `/upgrade` | Dependencies or a framework, with tests kept green |
| `/fix` | Reproduce, fix, regression test, pull request |
| `/hotfix` | An urgent fix, then a short postmortem |
| `/status` | Workflows in progress and how to resume them |

## Specialists

The orchestrator leads every command. Product, planner, architect, specifier, designer, and api-designer define the work. Frontend, backend, and data build it. Tester, reviewer, security, accessibility, performance, and debugger check it. Devops, SRE, maintainer, and docs operate it.

Frontend, backend, data, tester, devops, SRE, maintainer, and docs may change code. The api-designer edits contract files only. The debugger may add a failing test and nothing else. The other roles write documents.

## Rules

Core rules cover strict TypeScript, Zod at every boundary, feature folders, Vitest and Playwright, conventional commits, OWASP-minded security, WCAG AA, structured logging, and performance budgets.

Profiles add Next.js (Server Components first), Node API handlers, Expo (shared logic, platform UI, and i18n catalogs), and Turborepo (package boundaries and task graph).

## Add a profile

1. Add `content/rules/profiles/<name>/*.md` with `scope: profile` and `profile: <name>`.
2. Add the name to `profiles` in `src/content/schema.ts`.
3. Teach `detectProject` in `src/project/detect.ts` how to recognise the stack.
4. Run `pnpm test`.

## Add a coding agent

1. Add a pure function in `src/adapters/` that turns the loaded content and `cube.config.json` into a list of files.
2. Call it from `renderInstall` in `src/adapters/index.ts`.
3. Add the target name to `targets` in `src/content/schema.ts`.
4. Add an adapter test that checks the paths.

## Development

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```
