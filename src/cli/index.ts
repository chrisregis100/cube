import { Command } from 'commander'
import * as prompts from '@clack/prompts'
import { init, sync } from '../install.js'
import { configFromDetection, detectProject } from '../project/detect.js'
import { doctor } from '../project/doctor.js'
import {
  forges,
  packageManagers,
  profiles,
  targets,
  type CubeConfig,
  type Profile,
  type Target,
} from '../content/schema.js'
import type { WriteReport } from '../write/safe-writer.js'

const program = new Command()

program
  .name('cube')
  .description(
    'Install Cube specialist agents, gated workflows, and TypeScript rules into a repository.',
  )
  .version('0.1.0')

program
  .command('init')
  .description('Install Cube into a TypeScript repository')
  .argument('[dir]', 'Repository directory', process.cwd())
  .option('--yes', 'Use detected defaults and do not prompt')
  .option('--targets <list>', 'Comma-separated targets')
  .option('--profiles <list>', 'Comma-separated stack profiles')
  .option('--package-manager <name>', 'pnpm, npm, yarn, or bun')
  .option('--forge <name>', 'github, gitlab, or none')
  .option(
    '--force',
    'Overwrite an existing Cube install, including local edits',
  )
  .action(async (dir: string, flags: InitFlags) => {
    const root = dir
    const detected = detectProject(root)
    const config = flags.yes
      ? configFromFlags(detected, flags)
      : await promptConfig(detected, flags)
    const report = init(root, config, { force: flags.force === true })
    printReport(report)
    prompts.outro(
      'Cube is installed. Open your coding agent and run /discover or /init.',
    )
  })

program
  .command('sync')
  .description('Regenerate Cube files and keep files you edited')
  .argument('[dir]', 'Repository directory', process.cwd())
  .option('--force', 'Overwrite local edits')
  .action((dir: string, flags: { force?: boolean }) => {
    const report = sync(dir, { force: flags.force === true })
    printReport(report)
    prompts.outro(
      flags.force === true
        ? 'Cube files were overwritten.'
        : 'Cube is up to date.',
    )
  })

program
  .command('doctor')
  .description('Check the Cube install and the TypeScript strict baseline')
  .argument('[dir]', 'Repository directory', process.cwd())
  .action((dir: string) => {
    const report = doctor(dir)
    for (const note of report.notes) console.log(`note: ${note}`)
    for (const error of report.errors) console.error(`error: ${error}`)
    if (!report.ok) process.exitCode = 1
    else prompts.outro('Cube looks healthy.')
  })

interface InitFlags {
  yes?: boolean
  targets?: string
  profiles?: string
  packageManager?: string
  forge?: string
  force?: boolean
}

function configFromFlags(
  detected: ReturnType<typeof detectProject>,
  flags: InitFlags,
): CubeConfig {
  const overrides: Partial<
    Pick<CubeConfig, 'targets' | 'profiles' | 'packageManager' | 'forge'>
  > = {}
  if (flags.targets !== undefined) {
    overrides.targets = parseList(flags.targets, targets, 'target')
  }
  if (flags.profiles !== undefined) {
    overrides.profiles = parseList(flags.profiles, profiles, 'profile')
  }
  if (flags.packageManager !== undefined) {
    overrides.packageManager = parseOne(
      flags.packageManager,
      packageManagers,
      'package manager',
    )
  }
  if (flags.forge !== undefined)
    overrides.forge = parseOne(flags.forge, forges, 'forge')
  return configFromDetection(detected, overrides)
}

async function promptConfig(
  detected: ReturnType<typeof detectProject>,
  flags: InitFlags,
): Promise<CubeConfig> {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Pass --yes to run cube init without a terminal.')
  }
  prompts.intro('Cube')
  const chosenTargets = await prompts.multiselect<Target>({
    message: 'Which coding agents should Cube install for?',
    options: targets.map((target) => ({ value: target, label: target })),
    initialValues: flags.targets
      ? parseList(flags.targets, targets, 'target')
      : [...targets],
    required: true,
  })
  const chosenProfiles = await prompts.multiselect<Profile>({
    message: 'Which stack profiles apply?',
    options: profiles.map((profile) => ({ value: profile, label: profile })),
    initialValues: flags.profiles
      ? parseList(flags.profiles, profiles, 'profile')
      : detected.profiles,
    required: false,
  })
  assertNotCancelled<Target[]>(chosenTargets)
  assertNotCancelled<Profile[]>(chosenProfiles)
  const overrides: Partial<
    Pick<CubeConfig, 'targets' | 'profiles' | 'packageManager' | 'forge'>
  > = {
    targets: chosenTargets,
    profiles: chosenProfiles,
  }
  if (flags.packageManager !== undefined) {
    overrides.packageManager = parseOne(
      flags.packageManager,
      packageManagers,
      'package manager',
    )
  }
  if (flags.forge !== undefined)
    overrides.forge = parseOne(flags.forge, forges, 'forge')
  return configFromDetection(detected, overrides)
}

function parseList<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T[] {
  if (value.trim() === '') return []
  return value.split(',').map((item) => parseOne(item.trim(), allowed, label))
}

function parseOne<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T {
  const match = allowed.find((item) => item === value)
  if (match === undefined) {
    throw new Error(
      `Unknown ${label} "${value}". Expected one of: ${allowed.join(', ')}`,
    )
  }
  return match
}

function assertNotCancelled<T>(value: T | symbol): asserts value is T {
  if (prompts.isCancel(value)) {
    prompts.cancel('Cube init cancelled.')
    process.exit(1)
  }
}

function printReport(report: WriteReport): void {
  printGroup('created', report.created)
  printGroup('updated', report.updated)
  printGroup('unchanged', report.unchanged)
  printGroup('kept local edits', report.kept)
}

function printGroup(label: string, paths: string[]): void {
  if (paths.length === 0) return
  console.log(`${label}: ${paths.length}`)
}

program.parseAsync().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Cube failed'
  console.error(message)
  process.exitCode = 1
})
