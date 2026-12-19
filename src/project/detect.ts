import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import {
  type CubeConfig,
  type Forge,
  type PackageManager,
  type Profile,
} from '../content/schema.js'

export interface PackageJson {
  packageManager?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
}

export interface DetectedProject {
  packageManager: PackageManager
  profiles: Profile[]
  forge: Forge
  hasPackageJson: boolean
  hasTypeScript: boolean
}

export function detectProject(root: string): DetectedProject {
  const packageJsonPath = path.join(root, 'package.json')
  const hasPackageJson = existsSync(packageJsonPath)
  const packageJson = hasPackageJson
    ? readPackageJson(packageJsonPath)
    : undefined
  const dependencyNames = new Set([
    ...Object.keys(packageJson?.dependencies ?? {}),
    ...Object.keys(packageJson?.devDependencies ?? {}),
  ])
  return {
    packageManager: detectPackageManager(root, packageJson),
    profiles: detectProfiles(root, dependencyNames),
    forge: detectForge(root),
    hasPackageJson,
    hasTypeScript:
      existsSync(path.join(root, 'tsconfig.json')) ||
      dependencyNames.has('typescript'),
  }
}

export function configFromDetection(
  detected: DetectedProject,
  overrides: Partial<
    Pick<CubeConfig, 'targets' | 'profiles' | 'packageManager' | 'forge'>
  > = {},
): CubeConfig {
  return {
    version: 1,
    targets: overrides.targets ?? [
      'cursor',
      'claude-code',
      'codex',
      'agents-md',
    ],
    profiles: overrides.profiles ?? detected.profiles,
    packageManager: overrides.packageManager ?? detected.packageManager,
    forge: overrides.forge ?? detected.forge,
  }
}

function readPackageJson(file: string): PackageJson {
  const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'))
  if (!isPackageJson(parsed)) return {}
  return parsed
}

function isPackageJson(value: unknown): value is PackageJson {
  return typeof value === 'object' && value !== null
}

function detectPackageManager(
  root: string,
  packageJson: PackageJson | undefined,
): PackageManager {
  const declared = packageJson?.packageManager?.split('@')[0]
  if (
    declared === 'pnpm' ||
    declared === 'npm' ||
    declared === 'yarn' ||
    declared === 'bun'
  ) {
    return declared
  }
  if (existsSync(path.join(root, 'pnpm-lock.yaml'))) return 'pnpm'
  if (existsSync(path.join(root, 'yarn.lock'))) return 'yarn'
  if (
    existsSync(path.join(root, 'bun.lock')) ||
    existsSync(path.join(root, 'bun.lockb'))
  ) {
    return 'bun'
  }
  if (existsSync(path.join(root, 'package-lock.json'))) return 'npm'
  return 'npm'
}

function detectProfiles(root: string, dependencies: Set<string>): Profile[] {
  const found: Profile[] = []
  if (dependencies.has('next')) found.push('nextjs')
  if (
    dependencies.has('express') ||
    dependencies.has('fastify') ||
    dependencies.has('hono') ||
    dependencies.has('@nestjs/core')
  ) {
    found.push('node-api')
  }
  if (dependencies.has('expo') || dependencies.has('react-native'))
    found.push('expo')
  if (dependencies.has('turbo') || existsSync(path.join(root, 'turbo.json'))) {
    found.push('turborepo')
  }
  return found
}

function detectForge(root: string): Forge {
  const remote = gitOrigin(root)
  if (remote === undefined) return 'none'
  if (remote.includes('github.com')) return 'github'
  if (remote.includes('gitlab')) return 'gitlab'
  return 'none'
}

function gitOrigin(root: string): string | undefined {
  try {
    const url = execFileSync('git', ['remote', 'get-url', 'origin'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    return url.length > 0 ? url : undefined
  } catch {
    return undefined
  }
}
