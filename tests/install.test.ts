import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { BLOCK_START } from '../src/adapters/types.js'
import { init, sync } from '../src/install.js'
import { readConfig } from '../src/project/config.js'
import { doctor } from '../src/project/doctor.js'
import { readManifest } from '../src/project/manifest.js'
import { blockInterior } from '../src/write/safe-writer.js'
import { sha256 } from '../src/hash.js'

const directories: string[] = []

function tempRepo(): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'cube-install-'))
  directories.push(dir)
  writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({ name: 'sample', dependencies: { next: '16.0.0' } }),
  )
  writeFileSync(path.join(dir, 'pnpm-lock.yaml'), '')
  return dir
}

const strictTsconfig = {
  compilerOptions: {
    strict: true,
    noUncheckedIndexedAccess: true,
    exactOptionalPropertyTypes: true,
    noImplicitOverride: true,
    noFallthroughCasesInSwitch: true,
  },
}

afterEach(() => {
  for (const dir of directories.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('init and sync', () => {
  it('installs Cube and keeps a file the user edited', () => {
    const root = tempRepo()
    writeFileSync(
      path.join(root, 'tsconfig.json'),
      JSON.stringify(strictTsconfig),
    )
    const created = init(root, {
      version: 1,
      targets: ['cursor', 'claude-code', 'codex', 'agents-md'],
      profiles: ['nextjs'],
      packageManager: 'pnpm',
      forge: 'github',
    })
    expect(created.created.length).toBeGreaterThan(10)
    expect(readConfig(root).profiles).toEqual(['nextjs'])

    const featurePath = path.join(root, '.cursor/commands/feature.md')
    const original = readFileSync(featurePath, 'utf8')
    writeFileSync(featurePath, `${original}\nLocal note.\n`)

    const synced = sync(root)
    expect(synced.kept).toContain('.cursor/commands/feature.md')
    expect(readFileSync(featurePath, 'utf8')).toContain('Local note.')
    expect(
      readFileSync(path.join(root, '.cursor/commands/fix.md'), 'utf8'),
    ).toContain('Stop for approval')

    const report = doctor(root)
    expect(report.notes).toContain(
      '.cursor/commands/feature.md was edited locally',
    )
    expect(report.errors).toEqual([])
    expect(report.ok).toBe(true)
  })

  it('keeps an edited Cube block and still updates the surrounding file', () => {
    const root = tempRepo()
    init(root, {
      version: 1,
      targets: ['agents-md'],
      profiles: [],
      packageManager: 'npm',
      forge: 'none',
    })
    const agentsPath = path.join(root, 'AGENTS.md')
    const original = readFileSync(agentsPath, 'utf8')
    const interior = blockInterior(original)
    expect(interior).toBeDefined()
    writeFileSync(
      agentsPath,
      original.replace(BLOCK_START, `# Project notes\n\n${BLOCK_START}`),
    )
    const synced = sync(root)
    expect(synced.unchanged).toContain('AGENTS.md')
    expect(readFileSync(agentsPath, 'utf8')).toContain('# Project notes')

    const editedInterior = `${interior ?? ''}\n\nEdited by hand.`
    const current = readFileSync(agentsPath, 'utf8')
    writeFileSync(agentsPath, current.replace(interior ?? '', editedInterior))
    const kept = sync(root)
    expect(kept.kept).toContain('AGENTS.md')
    expect(blockInterior(readFileSync(agentsPath, 'utf8'))).toContain(
      'Edited by hand.',
    )
  })

  it('reports a stale generated file and a loose tsconfig', () => {
    const root = tempRepo()
    init(root, {
      version: 1,
      targets: ['cursor'],
      profiles: [],
      packageManager: 'npm',
      forge: 'none',
    })
    writeFileSync(
      path.join(root, 'tsconfig.json'),
      JSON.stringify({ compilerOptions: { strict: true } }),
    )
    const manual = path.join(root, '.cube/manual.md')
    const stale = '# stale\n'
    writeFileSync(manual, stale)
    const manifest = readManifest(root)
    manifest.files['.cube/manual.md'] = sha256(stale)
    writeFileSync(
      path.join(root, '.cube/manifest.json'),
      `${JSON.stringify(manifest, null, 2)}\n`,
    )

    const report = doctor(root)
    expect(report.ok).toBe(false)
    expect(
      report.errors.some((error) => error.includes('.cube/manual.md')),
    ).toBe(true)
    expect(
      report.errors.some((error) => error.includes('noUncheckedIndexedAccess')),
    ).toBe(true)
  })
})
