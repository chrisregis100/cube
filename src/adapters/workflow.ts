import type { Bucket, Command, CubeContent, Phase } from '../content/schema.js'
import { ensureTrailingNewline } from '../hash.js'

const bucketDirectory: Record<Bucket, string> = {
  feature: 'docs/features/<id>-<slug>',
  product: 'docs/product',
  architecture: 'docs/architecture',
  operations: 'docs/operations/<id>-<slug>',
  workflow: 'docs/workflows/<id>-<slug>',
}

export function statusPath(command: Command): string {
  return `${bucketDirectory[command.bucket]}/status.md`
}

export function artefactPath(command: Command, phase: Phase): string {
  if (phase.path !== undefined) return phase.path
  return `${bucketDirectory[command.bucket]}/${phase.artefact}`
}

export function renderWorkflow(content: CubeContent, command: Command): string {
  const phases = command.phases.map((name) => {
    const phase = content.phases.find((item) => item.name === name)
    if (phase === undefined) {
      throw new Error(
        `Command ${command.name} references unknown phase ${name}`,
      )
    }
    return phase
  })
  const lines: string[] = [
    `# Cube /${command.name}`,
    '',
    command.description,
    '',
    'You are the Cube orchestrator for this command. Read `.cube/agents/orchestrator.md` and follow it.',
    '',
    'Run exactly one phase at a time. At the end of a phase, stop and wait for approval. Do not start the next phase in the same turn.',
    '',
    '## Setup',
    '',
    `- Give this work the next free id. Scan \`docs/features\`, \`docs/workflows\`, and \`docs/operations\` for folders whose names start with a number, then use the next integer formatted as three digits.`,
    '- Make a short kebab-case slug from the title, at most 40 characters.',
    `- Keep status in \`${statusPath(command)}\`. Copy \`.cube/templates/status.md\` the first time, then tick the phase you just finished.`,
    `- Write each artefact from the matching file in \`.cube/templates\`.`,
  ]
  if (command.branch !== undefined) {
    lines.push(
      `- Create branch \`${command.branch}/<id>-<slug>\` from the default branch before changing code. Use conventional commits.`,
    )
  }
  lines.push('', '## Phases', '')
  phases.forEach((phase, index) => {
    const destination = artefactPath(command, phase)
    lines.push(
      `### ${index + 1}. ${phase.title}`,
      '',
      `Adopt ${phase.agents.map((agent) => `\`${agent}\``).join(', ')}. Read each agent's file in \`.cube/agents/\` and \`.cube/phases/${phase.name}.md\` before writing.`,
      '',
      `Write \`${destination}\` from \`.cube/templates/${phase.artefact}\`.`,
      '',
      phase.body.trim(),
      '',
      'Stop for approval. Summarize the artefact path, the decisions, and the open questions. Ask the user to approve, revise, or stop. Do not continue until they approve.',
      '',
    )
  })
  lines.push('## Command notes', '', command.body.trim(), '')
  return ensureTrailingNewline(lines.join('\n'))
}

export function operatingManual(): string {
  return ensureTrailingNewline(
    [
      '# Cube',
      '',
      'This repository is guided by Cube. The canonical agents, phases, workflows, rules, and templates live in `.cube/`.',
      '',
      '## Working agreement',
      '',
      '- One workflow phase at a time. Stop and wait for approval before the next phase.',
      '- Adopt a specialist by reading `.cube/agents/<name>.md` and doing only that role.',
      '- Validate every external input. Keep TypeScript strict. Do not use `any` or a non-null assertion to silence the compiler.',
      '- Document-only roles write under `docs/` and `.cube/`. They do not change application code.',
      '- Code changes stay on a branch named by the workflow, with conventional commits.',
      '- A pull request is opened only after tests and review are approved.',
      '- Resume interrupted work from the `status.md` of that workflow.',
      '',
      '## Where work is recorded',
      '',
      '- `docs/product/` for the vision, backlog, and roadmap',
      '- `docs/architecture/` for the system design, decision records, and lasting API contracts',
      '- `docs/features/<id>-<slug>/` for feature, fix, refactor, and API work',
      '- `docs/operations/<id>-<slug>/` for audits, releases, deploys, and postmortems',
      '- `docs/workflows/<id>-<slug>/` for onboarding and other cross-cutting work',
      '',
      'Read the rules in `.cube/rules/` before writing TypeScript.',
      '',
    ].join('\n'),
  )
}
