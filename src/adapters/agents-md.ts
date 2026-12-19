import type { CubeContent } from '../content/schema.js'
import type { OutputFile } from './types.js'
import { block } from './format.js'
import { operatingManual } from './workflow.js'

export function agentsBlock(content: CubeContent): OutputFile {
  const commands = content.commands
    .map(
      (command) =>
        `- ${command.name}: ${command.description} Read \`.cube/commands/${command.name}.md\`.`,
    )
    .join('\n')
  const agents = content.agents
    .map(
      (agent) =>
        `- ${agent.name}: ${agent.description} Read \`.cube/agents/${agent.name}.md\`.`,
    )
    .join('\n')
  const body = [
    operatingManual().trimEnd(),
    '',
    '## Workflows',
    '',
    'When asked to run a workflow, read the matching file under `.cube/commands/` and follow it exactly.',
    '',
    commands,
    '',
    '## Specialists',
    '',
    agents,
    '',
  ].join('\n')
  return {
    path: 'AGENTS.md',
    strategy: 'block',
    contents: block(body),
  }
}
