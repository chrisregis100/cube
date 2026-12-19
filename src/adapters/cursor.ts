import type { CubeConfig, CubeContent } from '../content/schema.js'
import type { OutputFile } from './types.js'
import { file, frontmatter, selectedRules, yamlString } from './format.js'
import { operatingManual, renderWorkflow } from './workflow.js'

export function cursorFiles(
  content: CubeContent,
  config: CubeConfig,
): OutputFile[] {
  const files: OutputFile[] = [
    file(
      '.cursor/rules/cube.mdc',
      frontmatter({
        alwaysApply: 'true',
        description: 'Cube workflow and TypeScript baseline',
      }) +
        operatingManual() +
        '\n' +
        selectedRules(content, config)
          .filter((rule) => rule.scope === 'core')
          .map((rule) => `## ${rule.title}\n\n${rule.body}`)
          .join('\n'),
    ),
  ]
  for (const rule of selectedRules(content, config).filter(
    (rule) => rule.scope === 'profile',
  )) {
    files.push(
      file(
        `.cursor/rules/cube-${rule.profile ?? 'profile'}-${rule.name}.mdc`,
        frontmatter({
          alwaysApply: 'false',
          description: rule.description,
          globs: rule.globs ?? '**/*.{ts,tsx}',
        }) + `# ${rule.title}\n\n${rule.body}`,
      ),
    )
  }
  for (const agent of content.agents) {
    files.push(
      file(
        `.cursor/agents/${agent.name}.md`,
        frontmatter({
          name: agent.name,
          description: yamlString(agent.description),
        }) + agent.body,
      ),
    )
  }
  for (const command of content.commands) {
    files.push(
      file(
        `.cursor/commands/${command.name}.md`,
        renderWorkflow(content, command),
      ),
    )
  }
  return files
}
