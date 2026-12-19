import { z } from 'zod'

export const targets = ['cursor', 'claude-code', 'codex', 'agents-md'] as const
export const profiles = ['nextjs', 'node-api', 'expo', 'turborepo'] as const
export const forges = ['github', 'gitlab', 'none'] as const
export const packageManagers = ['pnpm', 'npm', 'yarn', 'bun'] as const
export const groups = ['lead', 'define', 'build', 'verify', 'operate'] as const
export const editRights = [
  'none',
  'documents',
  'contracts',
  'failing-tests',
  'code',
] as const
export const buckets = [
  'feature',
  'product',
  'architecture',
  'operations',
  'workflow',
] as const

export const targetSchema = z.enum(targets)
export const profileSchema = z.enum(profiles)
export const forgeSchema = z.enum(forges)
export const packageManagerSchema = z.enum(packageManagers)
export const groupSchema = z.enum(groups)
export const editRightSchema = z.enum(editRights)
export const bucketSchema = z.enum(buckets)

export const cubeConfigSchema = z.object({
  version: z.literal(1),
  targets: z.array(targetSchema).min(1),
  profiles: z.array(profileSchema),
  packageManager: packageManagerSchema,
  forge: forgeSchema,
})

export const agentFrontmatterSchema = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1),
  group: groupSchema,
  canEdit: editRightSchema,
})

export const phaseFrontmatterSchema = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  agents: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1),
  artefact: z.string().regex(/^[a-z0-9-]+\.md$/),
  path: z.string().min(1).optional(),
  gate: z.literal(true),
})

export const commandFrontmatterSchema = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1),
  bucket: bucketSchema,
  branch: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  phases: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1),
})

export const ruleFrontmatterSchema = z.object({
  name: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1),
  scope: z.enum(['core', 'profile']),
  profile: profileSchema.optional(),
  globs: z.string().min(1).optional(),
})

export type Target = z.infer<typeof targetSchema>
export type Profile = z.infer<typeof profileSchema>
export type Forge = z.infer<typeof forgeSchema>
export type PackageManager = z.infer<typeof packageManagerSchema>
export type Group = z.infer<typeof groupSchema>
export type EditRight = z.infer<typeof editRightSchema>
export type Bucket = z.infer<typeof bucketSchema>
export type CubeConfig = z.infer<typeof cubeConfigSchema>

export interface Agent {
  name: string
  title: string
  description: string
  group: Group
  canEdit: EditRight
  body: string
}

export interface Phase {
  name: string
  title: string
  agents: string[]
  artefact: string
  path?: string
  gate: true
  body: string
}

export interface Command {
  name: string
  title: string
  description: string
  bucket: Bucket
  branch?: string
  phases: string[]
  body: string
}

export interface Rule {
  name: string
  title: string
  description: string
  scope: 'core' | 'profile'
  profile?: Profile
  globs?: string
  body: string
}

export interface Template {
  name: string
  body: string
}

export interface CubeContent {
  agents: Agent[]
  phases: Phase[]
  commands: Command[]
  rules: Rule[]
  templates: Template[]
}
