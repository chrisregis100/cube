export type WriteStrategy = 'replace' | 'block'

export interface OutputFile {
  path: string
  contents: string
  strategy: WriteStrategy
}

export const BLOCK_START = '<!-- cube:start -->'
export const BLOCK_END = '<!-- cube:end -->'
