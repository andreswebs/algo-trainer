/**
 * Main CLI entry point
 *
 * Entry point for the Algo Trainer CLI application.
 *
 * @module cli/main
 */

import { parseArgs } from '@std/cli/parse-args';
import {
  getEnvConfigPath,
  getEnvSeed,
  getEnvVarDocumentation,
  validateEnvironmentVariables,
} from '../config/env.ts';
import { ConfigManager } from '../config/manager.ts';
import { resolvePaths } from '../config/paths.ts';
import type { Context } from '../context.ts';
import type { UserPreferences } from '../types/global.ts';
import { now } from '../utils/clock.ts';
import { formatError } from '../utils/errors.ts';
import { LineReader } from '../utils/input.ts';
import { Logger, outputData } from '../utils/output.ts';
import { VERSION } from '../version.ts';
import { dispatch, getAvailableCommands } from './commands/mod.ts';
import { ExitCode, getExitCodeForError } from './exit-codes.ts';
import { extractGlobalFlags, type GlobalFlags } from './types.ts';

const PARSE_OPTIONS = {
  alias: {
    h: 'help',
    v: 'version',
  },
  boolean: ['help', 'version', 'verbose', 'quiet'],
  // Without this, text that looks like a number arrives as a number. `_` is the positional
  // arguments. `seed` belongs to `challenge`, `search` and `s` to `list`.
  string: ['_', 'config', 'seed', 'search', 's'],
  negatable: ['color', 'emoji', 'build', 'diff'],
  default: {
    verbose: false,
    quiet: false,
    color: true,
    emoji: true,
    build: true,
    diff: true,
  },
} as const;

function formatCommandList(): string {
  return getAvailableCommands()
    .map((cmd) => `    ${cmd.name.padEnd(12)} ${cmd.description}`)
    .join('\n');
}

function showHelp(logger: Logger): void {
  const help = `
Algo Trainer v${VERSION} - Practice algorithmic problem solving

USAGE:
    algo-trainer <command> [subcommand] [options] [args]

COMMANDS:
${formatCommandList()}

GLOBAL OPTIONS:
    -h, --help        Show this help message
    -v, --version     Show version information
    --verbose         Enable verbose output
    --quiet           Suppress non-essential output
    --no-color        Disable colored output
    --no-emoji        Disable emoji in output
    --config <path>   Specify custom config file path

${getEnvVarDocumentation()}

EXAMPLES:
    algo-trainer challenge easy           Start an easy challenge
    algo-trainer complete two-sum         Mark 'two-sum' as completed
    algo-trainer hint                     Get a hint for current problem
    algo-trainer config set language cpp  Set default language to C++
    algo-trainer init ~/my-practice       Initialize workspace

EXIT CODES:
    0    Success - Command completed successfully
    1    General error - Unexpected error occurred
    2    Usage error - Invalid arguments or usage
    3    Config error - Configuration issues
    4    Workspace error - Workspace not initialized or invalid
    5    Problem error - Problem not found or invalid
    7    Permission error - File permission denied

For more information about a specific command, run:
    algo-trainer <command> --help
`;

  logger.log(help.trim());
}

/**
 * Flags win over the preferences, which already include the AT_* variables. Without
 * preferences (before the configuration is loaded), the detected defaults apply.
 */
function applyOutputOptions(
  logger: Logger,
  flags: GlobalFlags,
  preferences?: UserPreferences,
): void {
  const { useColors, useEmoji } = logger.getOptions();
  logger.setOptions({
    useColors: useColors && flags.color && (preferences?.useColors ?? true),
    useEmoji: flags.emoji && (preferences?.useEmoji ?? useEmoji),
    verbosity: flags.verbose
      ? 'verbose'
      : flags.quiet
        ? 'quiet'
        : (preferences?.verbosity ?? 'normal'),
  });
}

export async function main(inputArgs: string[] = process.argv.slice(2)): Promise<void> {
  const logger = new Logger();
  const input = new LineReader();
  try {
    // Validate environment variables early
    try {
      validateEnvironmentVariables();
    } catch (error) {
      logger.error(error instanceof Error ? error.message : String(error));
      process.exit(ExitCode.USAGE_ERROR);
    }

    const args = parseArgs(inputArgs, PARSE_OPTIONS);
    const globalFlags = extractGlobalFlags(args);

    if (globalFlags.version) {
      outputData(`Algo Trainer v${VERSION}`);
      return;
    }

    applyOutputOptions(logger, globalFlags);

    if (globalFlags.config?.trim() === '') {
      logger.error('--config requires a file path');
      process.exit(ExitCode.USAGE_ERROR);
    }

    // Show global help only if no command is specified
    if ((globalFlags.help || args._.length === 0) && args._.length === 0) {
      showHelp(logger);
      return;
    }

    // If help flag is present but a command is specified, let the command handle it
    if (args._.length === 0) {
      showHelp(logger);
      return;
    }

    const paths = resolvePaths(globalFlags.config ?? getEnvConfigPath());
    const config = new ConfigManager(paths.configFile, logger);
    const { preferences } = await config.load();
    applyOutputOptions(logger, globalFlags, preferences);
    const ctx: Context = { config, paths, logger, now, seed: getEnvSeed(), input };

    const command = String(args._[0]);
    const result = await dispatch(command, args, ctx);

    if (!result.success) {
      logger.error(result.error ?? 'Command failed');
      process.exit(result.exitCode);
    }
  } catch (error) {
    const errorMessage = formatError(error);
    logger.error('Unexpected error occurred', errorMessage);
    const exitCode = getExitCodeForError(error);
    process.exit(exitCode);
  } finally {
    input.close();
  }
}
