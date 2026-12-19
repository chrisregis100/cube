import { createHash } from 'node:crypto'

export function sha256(contents: string): string {
  return createHash('sha256').update(contents).digest('hex')
}

export function ensureTrailingNewline(contents: string): string {
  return contents.endsWith('\n') ? contents : `${contents}\n`
}
