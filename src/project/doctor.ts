import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { renderInstall } from '../adapters/index.js'
import { blockInterior } from '../write/safe-writer.js'
import { sha256 } from '../hash.js'
import { loadContent } from '../content/load.js'
import type { CubeConfig } from '../content/schema.js'
import { readConfig } from './config.js'
import { readManifest } from './manifest.js'

export interface DoctorReport {
  ok: boolean
  errors: string[]
  notes: string[]
}

const requiredCompilerOptions: Record<string, boolean> = {
  strict: true,
  noUncheckedIndexedAccess: true,
  exactOptionalPropertyTypes: true,
  noImplicitOverride: true,
  noFallthroughCasesInSwitch: true,
}

export function doctor(
  root: string,
  config: CubeConfig = readConfig(root),
): DoctorReport {
  const errors: string[] = []
  const notes: string[] = []
  const content = loadContent()
  const files = renderInstall(content, config)
  const manifest = readManifest(root)

  for (const output of files) {
    const absolute = path.join(root, output.path)
    if (!existsSync(absolute)) {
      errors.push(`Missing ${output.path}`)
      continue
    }
    const current = readFileSync(absolute, 'utf8')
    const recorded = manifest.files[output.path]
    if (output.strategy === 'block') {
      const interior = blockInterior(current)
      const desired = blockInterior(output.contents)
      if (interior === undefined || desired === undefined) {
        errors.push(`${output.path} has no Cube block`)
        continue
      }
      if (recorded === undefined) {
        notes.push(`${output.path} is not in the Cube manifest`)
      } else if (sha256(interior) !== recorded) {
        notes.push(`${output.path} Cube block was edited locally`)
      } else if (interior !== desired) {
        errors.push(`${output.path} Cube block is stale. Run cube sync.`)
      }
      continue
    }
    if (current === output.contents) continue
    if (recorded === undefined || sha256(current) !== recorded) {
      notes.push(`${output.path} was edited locally`)
      continue
    }
    errors.push(`${output.path} is stale. Run cube sync.`)
  }

  const tsconfigPath = path.join(root, 'tsconfig.json')
  if (!existsSync(tsconfigPath)) {
    notes.push(
      'No tsconfig.json yet. Cube will check the strict baseline once it exists.',
    )
  } else {
    errors.push(...tsconfigProblems(readFileSync(tsconfigPath, 'utf8')))
  }

  return { ok: errors.length === 0, errors, notes }
}

function tsconfigProblems(source: string): string[] {
  let parsed: unknown
  try {
    parsed = parseJsonc(source)
  } catch {
    return ['tsconfig.json could not be parsed']
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('compilerOptions' in parsed)
  ) {
    return ['tsconfig.json is missing compilerOptions']
  }
  const options: unknown = parsed.compilerOptions
  if (typeof options !== 'object' || options === null) {
    return ['tsconfig.json compilerOptions is not an object']
  }
  const record = options as Record<string, unknown>
  const problems: string[] = []
  for (const [flag, expected] of Object.entries(requiredCompilerOptions)) {
    if (record[flag] !== expected) {
      problems.push(
        `tsconfig.json compilerOptions.${flag} must be ${String(expected)}`,
      )
    }
  }
  return problems
}

function parseJsonc(source: string): unknown {
  const withoutComments = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
  const withoutTrailingCommas = withoutComments.replace(/,\s*([}\]])/g, '$1')
  return JSON.parse(withoutTrailingCommas)
}
