import { describe, expect, it } from 'vitest'
import { renderInstall } from '../src/adapters/index.js'
import { loadContent } from '../src/content/load.js'
import type { CubeConfig, Target } from '../src/content/schema.js'

const content = loadContent()

function config(targets: Target[]): CubeConfig {
  return {
    version: 1,
    targets,
    profiles: ['nextjs'],
    packageManager: 'pnpm',
    forge: 'github',
  }
}

describe('adapters', () => {
  it('renders Cursor rules, commands, and subagents', () => {
    const paths = renderInstall(content, config(['cursor'])).map(
      (file) => file.path,
    )
    expect(paths).toContain('.cursor/rules/cube.mdc')
    expect(paths).toContain('.cursor/commands/feature.md')
    expect(paths).toContain('.cursor/agents/orchestrator.md')
    expect(paths).toContain('.cursor/rules/cube-nextjs-server.mdc')
    expect(paths.some((file) => file.includes('expo'))).toBe(false)
    expect(paths).toMatchSnapshot()
  })

  it('renders Claude Code skills, commands, and subagents', () => {
    const files = renderInstall(content, config(['claude-code']))
    const feature = files.find(
      (file) => file.path === '.claude/skills/feature/SKILL.md',
    )
    expect(feature?.contents).toContain('disable-model-invocation: true')
    expect(feature?.contents).toContain('Stop for approval')
    expect(
      files.some((file) => file.path === '.claude/commands/feature.md'),
    ).toBe(true)
    expect(files.some((file) => file.path === '.claude/agents/tester.md')).toBe(
      true,
    )
    expect(files.find((file) => file.path === 'CLAUDE.md')?.strategy).toBe(
      'block',
    )
    expect(files.map((file) => file.path)).toMatchSnapshot()
  })

  it('renders Codex skills and tells Codex how to invoke them', () => {
    const files = renderInstall(content, config(['codex']))
    const feature = files.find(
      (file) => file.path === '.agents/skills/feature/SKILL.md',
    )
    expect(feature?.contents).toContain('run this skill with $feature')
    expect(files.find((file) => file.path === 'AGENTS.md')?.contents).toContain(
      '<!-- cube:start -->',
    )
    expect(files.map((file) => file.path)).toMatchSnapshot()
  })

  it('renders a generic AGENTS.md index', () => {
    const files = renderInstall(content, config(['agents-md']))
    const agents = files.find((file) => file.path === 'AGENTS.md')
    expect(agents?.contents).toContain('.cube/commands/feature.md')
    expect(agents?.contents).toContain('.cube/agents/planner.md')
    expect(files.some((file) => file.path.startsWith('.cursor/'))).toBe(false)
    expect(files.some((file) => file.path.startsWith('.claude/'))).toBe(false)
    expect(files.map((file) => file.path)).toMatchSnapshot()
  })
})
