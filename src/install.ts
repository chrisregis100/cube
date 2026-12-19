import { existsSync } from 'node:fs'
import path from 'node:path'
import { renderInstall } from './adapters/index.js'
import { loadContent } from './content/load.js'
import type { CubeConfig } from './content/schema.js'
import { configFileName, readConfig, writeConfig } from './project/config.js'
import { writeOutput, type WriteReport } from './write/safe-writer.js'

export function install(
  root: string,
  config: CubeConfig,
  options: { force?: boolean } = {},
): WriteReport {
  const content = loadContent()
  const files = renderInstall(content, config)
  writeConfig(root, config)
  return writeOutput(root, files, options)
}

export function init(
  root: string,
  config: CubeConfig,
  options: { force?: boolean } = {},
): WriteReport {
  const configPath = path.join(root, configFileName)
  if (existsSync(configPath) && options.force !== true) {
    throw new Error(
      `${configFileName} already exists. Run cube sync, or cube init --force to overwrite.`,
    )
  }
  return install(root, config, options)
}

export function sync(
  root: string,
  options: { force?: boolean } = {},
): WriteReport {
  return install(root, readConfig(root), options)
}
