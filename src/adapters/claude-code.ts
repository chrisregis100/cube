import type { CubeConfig, CubeContent, EditRight } from '../content/schema.js'
import type { OutputFile } from './types.js'
import {
  block,
  file,
  frontmatter,
  selectedRules,
  yamlString,
} from './format.js'
import { operatingManual, renderWorkflow } from './workflow.js'

const claudeTools: Record<EditRight, string> = {
  none: 'Read, Grep, Glob',
  documents: 'Read, Grep, Glob, Write, Edit',
  contracts: 'Read, Grep, Glob, Write, Edit',
  'failing-tests': 'Read, Grep, Glob, Write, Edit, Bash',
  code: 'Read, Grep, Glob, Write, Edit, Bash',
}

export function claudeFiles(
  content: CubeContent,
  config: CubeConfig,
): OutputFile[] {
  const files: OutputFile[] = [
    {
      path: 'CLAUDE.md',
      strategy: 'block',
      contents: block(operatingManual()),
    },
    file('.claude/rules/cube-workflow.md', operatingManual()),
  ]
  for (const rule of selectedRules(content, config)) {
    if (rule.scope === 'profile') {
      const globs = rule.globs ?? '**/*.{ts,tsx}'
      files.push(
        file(
          `.claude/rules/cube-${rule.name}.md`,
          `---\npaths:\n  - "${globs}"\n---\n\n# ${rule.title}\n\n${rule.body}`,
        ),
      )
      continue
    }
    files.push(
      file(
        `.claude/rules/cube-${rule.name}.md`,
        `# ${rule.title}\n\n${rule.body}`,
      ),
    )
  }
  for (const agent of content.agents) {
    files.push(
      file(
        `.claude/agents/${agent.name}.md`,
        frontmatter({
          name: agent.name,
          description: yamlString(agent.description),
          tools: claudeTools[agent.canEdit],
        }) + agent.body,
      ),
    )
  }
  for (const command of content.commands) {
    const workflow = renderWorkflow(content, command)
    files.push(
      file(
        `.claude/skills/${command.name}/SKILL.md`,
        frontmatter({
          name: command.name,
          description: yamlString(command.description),
          'disable-model-invocation': 'true',
          'argument-hint': '"[what you want done]"',
        }) + workflow,
      ),
    )
    files.push(
      file(
        `.claude/commands/${command.name}.md`,
        frontmatter({
          description: yamlString(command.description),
          'disable-model-invocation': 'true',
          'argument-hint': '"[what you want done]"',
        }) + workflow,
      ),
    )
  }
  return files
}
