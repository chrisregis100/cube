import type { CubeContent } from '../content/schema.js'
import type { OutputFile } from './types.js'
import { file, frontmatter, yamlString } from './format.js'
import { renderWorkflow } from './workflow.js'

export function codexFiles(content: CubeContent): OutputFile[] {
  return content.commands.map((command) =>
    file(
      `.agents/skills/${command.name}/SKILL.md`,
      frontmatter({
        name: command.name,
        description: yamlString(command.description),
      }) +
        `In Codex, run this skill with $${command.name}.\n\n` +
        renderWorkflow(content, command),
    ),
  )
}
