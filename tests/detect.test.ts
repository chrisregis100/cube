import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { configFromDetection, detectProject } from '../src/project/detect.js'

const directories: string[] = []

function tempDir(): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'cube-detect-'))
  directories.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of directories.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe('detectProject', () => {
  it('reads the package manager, the stack, and the forge', () => {
    const root = tempDir()
    writeFileSync(
      path.join(root, 'package.json'),
      JSON.stringify({
        packageManager: 'pnpm@10.0.0',
        dependencies: { next: '16.0.0', expo: '52.0.0' },
        devDependencies: { turbo: '2.0.0', typescript: '5.6.0' },
      }),
    )
    execFileSync('git', ['-c', 'init.defaultBranch=main', 'init'], {
      cwd: root,
    })
    execFileSync(
      'git',
      ['remote', 'add', 'origin', 'https://github.com/example/app.git'],
      {
        cwd: root,
      },
    )

    const detected = detectProject(root)
    expect(detected.packageManager).toBe('pnpm')
    expect(detected.profiles).toEqual(['nextjs', 'expo', 'turborepo'])
    expect(detected.forge).toBe('github')
    expect(detected.hasTypeScript).toBe(true)

    const config = configFromDetection(detected)
    expect(config.targets).toEqual([
      'cursor',
      'claude-code',
      'codex',
      'agents-md',
    ])
    expect(config.forge).toBe('github')
  })

  it('falls back when the directory is empty', () => {
    const detected = detectProject(tempDir())
    expect(detected.packageManager).toBe('npm')
    expect(detected.profiles).toEqual([])
    expect(detected.forge).toBe('none')
    expect(detected.hasPackageJson).toBe(false)
  })
})
