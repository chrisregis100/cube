import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { cubeConfigSchema, type CubeConfig } from '../content/schema.js'

export const configFileName = 'cube.config.json'

export function readConfig(root: string): CubeConfig {
  const absolute = path.join(root, configFileName)
  if (!existsSync(absolute)) {
    throw new Error(`No ${configFileName} in ${root}. Run cube init first.`)
  }
  const parsed: unknown = JSON.parse(readFileSync(absolute, 'utf8'))
  return cubeConfigSchema.parse(parsed)
}

export function writeConfig(root: string, config: CubeConfig): void {
  const absolute = path.join(root, configFileName)
  writeFileSync(absolute, `${JSON.stringify(config, null, 2)}\n`)
}
