import type { CubeConfig, CubeContent } from '../content/schema.js'
import { ensureTrailingNewline } from '../hash.js'
import { BLOCK_END, BLOCK_START, type OutputFile } from './types.js'

export function selectedRules(content: CubeContent, config: CubeConfig) {
  return content.rules.filter(
    (rule) =>
      rule.scope === 'core' ||
      (rule.profile !== undefined && config.profiles.includes(rule.profile)),
  )
}

export function file(filePath: string, contents: string): OutputFile {
  return {
    path: filePath,
    strategy: 'replace',
    contents: ensureTrailingNewline(contents),
  }
}

export function frontmatter(fields: Record<string, string>): string {
  const lines = Object.entries(fields).map(([key, value]) => `${key}: ${value}`)
  return `---\n${lines.join('\n')}\n---\n\n`
}

export function yamlString(value: string): string {
  return JSON.stringify(value)
}

export function block(body: string): string {
  return ensureTrailingNewline(`${BLOCK_START}\n${body.trim()}\n${BLOCK_END}\n`)
}
