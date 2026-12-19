import type { CubeConfig, CubeContent } from '../content/schema.js'
import { ensureTrailingNewline } from '../hash.js'
import { agentsBlock } from './agents-md.js'
import { claudeFiles } from './claude-code.js'
import { codexFiles } from './codex.js'
import { cursorFiles } from './cursor.js'
import { file } from './format.js'
import type { OutputFile } from './types.js'
import { operatingManual, renderWorkflow } from './workflow.js'

export function renderInstall(
  content: CubeContent,
  config: CubeConfig,
): OutputFile[] {
  const files: OutputFile[] = [...canonicalFiles(content, config)]
  if (config.targets.includes('cursor'))
    files.push(...cursorFiles(content, config))
  if (config.targets.includes('claude-code'))
    files.push(...claudeFiles(content, config))
  if (config.targets.includes('codex')) files.push(...codexFiles(content))
  if (
    config.targets.includes('codex') ||
    config.targets.includes('agents-md')
  ) {
    files.push(agentsBlock(content))
  }
  return files.sort((left, right) => left.path.localeCompare(right.path))
}

function canonicalFiles(
  content: CubeContent,
  config: CubeConfig,
): OutputFile[] {
  const files: OutputFile[] = [
    file('.cube/README.md', cubeReadme()),
    file('.cube/manual.md', operatingManual()),
  ]
  for (const agent of content.agents) {
    files.push(
      file(
        `.cube/agents/${agent.name}.md`,
        ensureTrailingNewline(
          `# ${agent.title}\n\n${agent.description}\n\nEdit rights: ${agent.canEdit}.\n\n${agent.body}`,
        ),
      ),
    )
  }
  for (const phase of content.phases) {
    files.push(
      file(
        `.cube/phases/${phase.name}.md`,
        ensureTrailingNewline(`# ${phase.title}\n\n${phase.body}`),
      ),
    )
  }
  for (const command of content.commands) {
    files.push(
      file(
        `.cube/commands/${command.name}.md`,
        renderWorkflow(content, command),
      ),
    )
  }
  for (const rule of content.rules) {
    if (
      rule.scope === 'profile' &&
      (rule.profile === undefined || !config.profiles.includes(rule.profile))
    ) {
      continue
    }
    const folder =
      rule.scope === 'core'
        ? '.cube/rules'
        : `.cube/rules/${rule.profile ?? 'profile'}`
    files.push(
      file(
        `${folder}/${rule.name}.md`,
        ensureTrailingNewline(`# ${rule.title}\n\n${rule.body}`),
      ),
    )
  }
  for (const template of content.templates) {
    files.push(file(`.cube/templates/${template.name}`, template.body))
  }
  return files
}

function cubeReadme(): string {
  return ensureTrailingNewline(
    [
      '# Cube files',
      '',
      'Cube generated this folder. It is the shared source the coding agents read.',
      '',
      '- `agents/` specialist roles',
      '- `commands/` workflows, one phase at a time, with an approval stop after each phase',
      '- `phases/` how to perform a single phase',
      '- `rules/` TypeScript rules for this repository',
      '- `templates/` artefacts each phase fills in',
      '- `manual.md` the working agreement',
      '',
      'Change these files when you want to change how Cube behaves in this repository. `cube sync` keeps a file you have edited.',
      '',
    ].join('\n'),
  )
}
