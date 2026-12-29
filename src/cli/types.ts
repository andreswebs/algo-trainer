/**
 * CLI type definitions
 *
 * Types specific to the CLI interface, aligned with @std/cli parseArgs.
 *
 * @module cli/types
 */

import type { Args } from '@std/cli/parse-args';
import type { Context } from '../context.ts';
import type { CommandResult } from '../types/global.ts';

/**
 * Handler function for a CLI command
 */
export type CommandHandler = (args: Args, ctx: Context) => Promise<CommandResult>;

/**
 * Global CLI flags that apply to all commands
 */
export interface GlobalFlags {
  help: boolean;
  version: boolean;
  verbose: boolean;
  quiet: boolean;
  config: string | undefined;
  color: boolean;
  emoji: boolean;
}

/**
 * Extract global flags from parsed args
 */
export function extractGlobalFlags(args: Args): GlobalFlags {
  return {
    help: Boolean(args.help),
    version: Boolean(args.version),
    verbose: Boolean(args.verbose),
    quiet: Boolean(args.quiet),
    config: args.config as string | undefined,
    color: args.color !== false,
    emoji: args.emoji !== false,
  };
}
