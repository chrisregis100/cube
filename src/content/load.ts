import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import {
  agentFrontmatterSchema,
  commandFrontmatterSchema,
  phaseFrontmatterSchema,
  ruleFrontmatterSchema,
  type Agent,
  type Command,
  type CubeContent,
  type Phase,
  type Rule,
  type Template,
} from './schema.js'
import { packageRootFrom } from './paths.js'

interface MarkdownFile {
  file: string
  data: Record<string, unknown>
  body: string
}

function readMarkdownFiles(dir: string): MarkdownFile[] {
  const entries = readdirSync(dir)
    .filter((entry) => entry.endsWith('.md'))
    .sort()
  return entries.map((file) => {
    const raw = readFileSync(path.join(dir, file), 'utf8')
    const parsed = matter(raw)
    return {
      file,
      data: parsed.data,
      body: parsed.content.trim(),
    }
  })
}

function requireBody(file: string, body: string): string {
  if (body.length === 0) {
    throw new Error(`${file} has an empty body`)
  }
  return `${body}\n`
}

export function loadContent(
  root = packageRootFrom(import.meta.url),
): CubeContent {
  const contentDir = path.join(root, 'content')
  const agents = readMarkdownFiles(path.join(contentDir, 'agents')).map(
    (file): Agent => {
      const frontmatter = agentFrontmatterSchema.parse(file.data)
      return { ...frontmatter, body: requireBody(file.file, file.body) }
    },
  )
  const phases = readMarkdownFiles(path.join(contentDir, 'phases')).map(
    (file): Phase => {
      const frontmatter = phaseFrontmatterSchema.parse(file.data)
      const phase: Phase = {
        name: frontmatter.name,
        title: frontmatter.title,
        agents: frontmatter.agents,
        artefact: frontmatter.artefact,
        gate: true,
        body: requireBody(file.file, file.body),
      }
      if (frontmatter.path !== undefined) phase.path = frontmatter.path
      return phase
    },
  )
  const commands = readMarkdownFiles(path.join(contentDir, 'commands')).map(
    (file): Command => {
      const frontmatter = commandFrontmatterSchema.parse(file.data)
      const command: Command = {
        name: frontmatter.name,
        title: frontmatter.title,
        description: frontmatter.description,
        bucket: frontmatter.bucket,
        phases: frontmatter.phases,
        body: requireBody(file.file, file.body),
      }
      if (frontmatter.branch !== undefined) command.branch = frontmatter.branch
      return command
    },
  )
  const coreRules = readMarkdownFiles(
    path.join(contentDir, 'rules', 'core'),
  ).map((file): Rule => parseRule(file, 'core'))
  const profileRoot = path.join(contentDir, 'rules', 'profiles')
  const profileRules = readdirSync(profileRoot)
    .sort()
    .flatMap((profileDir) =>
      readMarkdownFiles(path.join(profileRoot, profileDir)).map(
        (file): Rule => {
          const rule = parseRule(file, 'profile')
          if (rule.profile !== profileDir) {
            throw new Error(
              `${file.file} is in profiles/${profileDir} but declares profile ${rule.profile ?? 'none'}`,
            )
          }
          return rule
        },
      ),
    )
  const templates: Template[] = readdirSync(path.join(contentDir, 'templates'))
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => ({
      name: file,
      body: ensureTrailingNewline(
        readFileSync(path.join(contentDir, 'templates', file), 'utf8'),
      ),
    }))

  const content: CubeContent = {
    agents,
    phases,
    commands,
    rules: [...coreRules, ...profileRules],
    templates,
  }
  const problems = validateContent(content)
  if (problems.length > 0) {
    throw new Error(`Cube content is invalid:\n${problems.join('\n')}`)
  }
  return content
}

function parseRule(file: MarkdownFile, expectedScope: Rule['scope']): Rule {
  const frontmatter = ruleFrontmatterSchema.parse(file.data)
  if (frontmatter.scope !== expectedScope) {
    throw new Error(
      `${file.file} is in the ${expectedScope} rules folder but declares scope ${frontmatter.scope}`,
    )
  }
  const rule: Rule = {
    name: frontmatter.name,
    title: frontmatter.title,
    description: frontmatter.description,
    scope: frontmatter.scope,
    body: requireBody(file.file, file.body),
  }
  if (frontmatter.profile !== undefined) rule.profile = frontmatter.profile
  if (frontmatter.globs !== undefined) rule.globs = frontmatter.globs
  return rule
}

function ensureTrailingNewline(value: string): string {
  return value.endsWith('\n') ? value : `${value}\n`
}

export function validateContent(content: CubeContent): string[] {
  const problems: string[] = []
  const agentNames = new Set(content.agents.map((agent) => agent.name))
  const phaseNames = new Set(content.phases.map((phase) => phase.name))
  const templateNames = new Set(
    content.templates.map((template) => template.name),
  )

  reportDuplicates(
    problems,
    'agent',
    content.agents.map((agent) => agent.name),
  )
  reportDuplicates(
    problems,
    'phase',
    content.phases.map((phase) => phase.name),
  )
  reportDuplicates(
    problems,
    'command',
    content.commands.map((command) => command.name),
  )
  reportDuplicates(
    problems,
    'rule',
    content.rules.map((rule) => rule.name),
  )

  for (const phase of content.phases) {
    for (const agentName of phase.agents) {
      if (!agentNames.has(agentName)) {
        problems.push(
          `Phase ${phase.name} references unknown agent ${agentName}`,
        )
      }
    }
    if (!templateNames.has(phase.artefact)) {
      problems.push(
        `Phase ${phase.name} references missing template ${phase.artefact}`,
      )
    }
  }

  for (const command of content.commands) {
    for (const phaseName of command.phases) {
      if (!phaseNames.has(phaseName)) {
        problems.push(
          `Command ${command.name} references unknown phase ${phaseName}`,
        )
      }
    }
  }

  for (const rule of content.rules) {
    if (rule.scope === 'profile' && rule.profile === undefined) {
      problems.push(`Profile rule ${rule.name} is missing a profile`)
    }
    if (rule.scope === 'core' && rule.profile !== undefined) {
      problems.push(`Core rule ${rule.name} must not set a profile`)
    }
  }

  return problems
}

function reportDuplicates(
  problems: string[],
  label: string,
  names: string[],
): void {
  const seen = new Set<string>()
  for (const name of names) {
    if (seen.has(name)) problems.push(`Duplicate ${label} name ${name}`)
    seen.add(name)
  }
}
