import { describe, expect, it } from 'vitest'
import { loadContent } from '../src/content/load.js'

describe('content', () => {
  const content = loadContent()

  it('loads the specialist team and the workflows', () => {
    expect(content.agents).toHaveLength(20)
    expect(content.commands).toHaveLength(22)
    expect(content.phases.length).toBeGreaterThanOrEqual(22)
  })

  it('gives every phase a real agent, a template, and an approval gate', () => {
    const agents = new Set(content.agents.map((agent) => agent.name))
    const templates = new Set(
      content.templates.map((template) => template.name),
    )
    for (const phase of content.phases) {
      expect(phase.gate).toBe(true)
      expect(templates.has(phase.artefact)).toBe(true)
      for (const agent of phase.agents) expect(agents.has(agent)).toBe(true)
    }
  })

  it('builds /feature from the shared phases', () => {
    const feature = content.commands.find(
      (command) => command.name === 'feature',
    )
    expect(feature?.phases).toEqual([
      'plan',
      'spec',
      'design',
      'build',
      'test',
      'review',
      'pr',
    ])
    expect(feature?.branch).toBe('feat')
  })
})
