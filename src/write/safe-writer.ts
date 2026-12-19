import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { BLOCK_END, BLOCK_START, type OutputFile } from '../adapters/types.js'
import { sha256 } from '../hash.js'

export const manifestPath = '.cube/manifest.json'

export interface Manifest {
  version: 1
  files: Record<string, string>
}

export interface WriteReport {
  created: string[]
  updated: string[]
  unchanged: string[]
  kept: string[]
}

export function writeOutput(
  root: string,
  files: OutputFile[],
  options: { force?: boolean } = {},
): WriteReport {
  const report: WriteReport = {
    created: [],
    updated: [],
    unchanged: [],
    kept: [],
  }
  const previous = readManifest(root)
  const next: Manifest = { version: 1, files: { ...previous.files } }

  for (const output of files) {
    const absolute = path.join(root, output.path)
    const existing = existsSync(absolute)
      ? readFileSync(absolute, 'utf8')
      : undefined
    if (output.strategy === 'block') {
      applyBlock(
        output,
        existing,
        previous,
        next,
        report,
        options.force === true,
      )
    } else {
      applyReplace(
        output,
        existing,
        previous,
        next,
        report,
        options.force === true,
      )
    }
    if (report.kept.includes(output.path)) continue
    mkdirSync(path.dirname(absolute), { recursive: true })
    const written = next.files[output.path]
    if (written === undefined) continue
    const contents = pendingContents(
      output,
      existing,
      previous,
      options.force === true,
    )
    if (contents === undefined) continue
    writeFileSync(absolute, contents)
  }

  const manifestAbsolute = path.join(root, manifestPath)
  mkdirSync(path.dirname(manifestAbsolute), { recursive: true })
  writeFileSync(manifestAbsolute, `${JSON.stringify(next, null, 2)}\n`)
  return report
}

function applyReplace(
  output: OutputFile,
  existing: string | undefined,
  previous: Manifest,
  next: Manifest,
  report: WriteReport,
  force: boolean,
): void {
  const hash = sha256(output.contents)
  if (existing === undefined) {
    next.files[output.path] = hash
    report.created.push(output.path)
    return
  }
  if (existing === output.contents) {
    next.files[output.path] = hash
    report.unchanged.push(output.path)
    return
  }
  const previousHash = previous.files[output.path]
  const userEdited =
    previousHash === undefined || sha256(existing) !== previousHash
  if (userEdited && !force) {
    report.kept.push(output.path)
    return
  }
  next.files[output.path] = hash
  report.updated.push(output.path)
}

function applyBlock(
  output: OutputFile,
  existing: string | undefined,
  previous: Manifest,
  next: Manifest,
  report: WriteReport,
  force: boolean,
): void {
  const desired = output.contents
  const desiredInterior = blockInterior(desired)
  if (desiredInterior === undefined) {
    throw new Error(`${output.path} is missing Cube block markers`)
  }
  if (existing === undefined) {
    next.files[output.path] = sha256(desiredInterior)
    report.created.push(output.path)
    return
  }
  const currentInterior = blockInterior(existing)
  if (currentInterior === undefined) {
    next.files[output.path] = sha256(desiredInterior)
    report.updated.push(output.path)
    return
  }
  if (currentInterior === desiredInterior) {
    next.files[output.path] = sha256(desiredInterior)
    report.unchanged.push(output.path)
    return
  }
  const previousHash = previous.files[output.path]
  const userEdited =
    previousHash === undefined || sha256(currentInterior) !== previousHash
  if (userEdited && !force) {
    report.kept.push(output.path)
    return
  }
  next.files[output.path] = sha256(desiredInterior)
  report.updated.push(output.path)
}

function pendingContents(
  output: OutputFile,
  existing: string | undefined,
  previous: Manifest,
  force: boolean,
): string | undefined {
  if (output.strategy === 'replace') {
    if (existing === undefined || existing === output.contents)
      return output.contents
    const previousHash = previous.files[output.path]
    const userEdited =
      previousHash === undefined || sha256(existing) !== previousHash
    if (userEdited && !force) return undefined
    return output.contents
  }
  const desiredInterior = blockInterior(output.contents)
  if (desiredInterior === undefined) return undefined
  if (existing === undefined) return output.contents
  const currentInterior = blockInterior(existing)
  if (currentInterior === undefined) {
    const separator =
      existing.endsWith('\n') || existing.length === 0 ? '' : '\n'
    return `${existing}${separator}\n${output.contents}`
  }
  if (currentInterior === desiredInterior) return existing
  const previousHash = previous.files[output.path]
  const userEdited =
    previousHash === undefined || sha256(currentInterior) !== previousHash
  if (userEdited && !force) return undefined
  return replaceBlock(existing, desiredInterior)
}

function replaceBlock(existing: string, interior: string): string {
  const pattern = new RegExp(
    `${escapeRegExp(BLOCK_START)}[\\s\\S]*?${escapeRegExp(BLOCK_END)}\\n?`,
  )
  return existing.replace(
    pattern,
    `${BLOCK_START}\n${interior.trim()}\n${BLOCK_END}\n`,
  )
}

export function blockInterior(contents: string): string | undefined {
  const start = contents.indexOf(BLOCK_START)
  const end = contents.indexOf(BLOCK_END)
  if (start === -1 || end === -1 || end < start) return undefined
  return contents.slice(start + BLOCK_START.length, end).trim()
}

export function readManifest(root: string): Manifest {
  const absolute = path.join(root, manifestPath)
  if (!existsSync(absolute)) return { version: 1, files: {} }
  const parsed: unknown = JSON.parse(readFileSync(absolute, 'utf8'))
  if (typeof parsed !== 'object' || parsed === null || !('files' in parsed)) {
    return { version: 1, files: {} }
  }
  const files = parsed.files
  if (typeof files !== 'object' || files === null)
    return { version: 1, files: {} }
  const record: Record<string, string> = {}
  for (const [key, value] of Object.entries(files)) {
    if (typeof value === 'string') record[key] = value
  }
  return { version: 1, files: record }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
