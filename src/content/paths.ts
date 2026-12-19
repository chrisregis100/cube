import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export function findPackageRoot(start: string): string {
  let dir = path.resolve(start)
  for (let depth = 0; depth < 8; depth += 1) {
    const hasContent = existsSync(path.join(dir, 'content', 'agents'))
    const hasPackage = existsSync(path.join(dir, 'package.json'))
    if (hasContent && hasPackage) return dir
    const parent = path.dirname(dir)
    if (parent === dir) break
    dir = parent
  }
  throw new Error(
    'Cube content was not found. Run Cube from the package that contains the content directory.',
  )
}

export function packageRootFrom(importMetaUrl: string): string {
  return findPackageRoot(path.dirname(fileURLToPath(importMetaUrl)))
}
