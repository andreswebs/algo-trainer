/**
 * Command registry and dispatcher
 *
 * Central module for registering and dispatching CLI commands.
 *
 * @module cli/commands/mod
 */

import type { Args } from '@std/cli/parse-args';
import type { Context } from '../../context.ts';
import type { CommandResult } from '../../types/global.ts';
import { ExitCode } from '../exit-codes.ts';
import type { Flag } from '../flags.ts';
import type { CommandHandler } from '../types.ts';
import { challengeCommand } from './challenge.ts';
import { completeCommand } from './complete.ts';
import { configCommand } from './config.ts';
import { hintCommand } from './hint.ts';
import { initCommand } from './init.ts';
import { listCommand } from './list.ts';
import { progressCommand } from './progress.ts';
import { runCommand } from './run.ts';

interface CommandEntry {
  handler: CommandHandler;
  description: string;
  flags: readonly Flag[];
}

const commands: Record<string, CommandEntry> = {
  challenge: {
    handler: challengeCommand,
    description: 'Start a new coding challenge',
    flags: [
      { name: 'difficulty', short: 'd', kind: 'text' },
      { name: 'category', short: 'c', kind: 'text' },
      { name: 'topic', short: 't', kind: 'text' },
      { name: 'language', short: 'l', kind: 'text' },
      { name: 'force', short: 'f', kind: 'boolean' },
      { name: 'random', kind: 'boolean' },
      { name: 'seed', kind: 'text' },
    ],
  },
  complete: {
    handler: completeCommand,
    description: 'Mark a problem as completed',
    flags: [
      { name: 'notes', short: 'n', kind: 'text' },
      { name: 'language', short: 'l', kind: 'text' },
      { name: 'no-archive', kind: 'boolean' },
    ],
  },
  hint: {
    handler: hintCommand,
    description: 'Get a hint for the current problem',
    flags: [
      { name: 'level', kind: 'count' },
      { name: 'all', short: 'a', kind: 'boolean' },
    ],
  },
  config: {
    handler: configCommand,
    description: 'Manage configuration settings',
    flags: [{ name: 'json', kind: 'boolean' }],
  },
  init: {
    handler: initCommand,
    description: 'Initialize a new workspace',
    flags: [{ name: 'force', short: 'f', kind: 'boolean' }],
  },
  list: {
    handler: listCommand,
    description: 'List and filter available problems',
    flags: [
      { name: 'difficulty', short: 'd', kind: 'text' },
      { name: 'tag', short: 't', kind: 'text' },
      { name: 'category', short: 'c', kind: 'text' },
      { name: 'search', short: 's', kind: 'text' },
      { name: 'limit', short: 'l', kind: 'count' },
      { name: 'json', kind: 'boolean' },
    ],
  },
  progress: {
    handler: progressCommand,
    description: 'View progress stats and completion',
    flags: [
      { name: 'detailed', short: 'd', kind: 'boolean' },
      { name: 'category', short: 'c', kind: 'boolean' },
      { name: 'json', kind: 'boolean' },
    ],
  },
  run: {
    handler: runCommand,
    description: 'Build and run the scaffolded solution',
    flags: [
      { name: 'language', short: 'l', kind: 'text' },
      { name: 'input', short: 'i', kind: 'text' },
      { name: 'expected', short: 'e', kind: 'text' },
      { name: 'build', kind: 'boolean', negatable: true },
      { name: 'diff', kind: 'boolean', negatable: true },
    ],
  },
};

export function getAvailableCommands(): Array<{ name: string; description: string }> {
  return Object.entries(commands).map(([name, entry]) => ({
    name,
    description: entry.description,
  }));
}

export function getCommandFlags(command: string): readonly Flag[] | undefined {
  return Object.hasOwn(commands, command) ? commands[command].flags : undefined;
}

export async function dispatch(command: string, args: Args, ctx: Context): Promise<CommandResult> {
  const entry = Object.hasOwn(commands, command) ? commands[command] : undefined;
  if (!entry) {
    const availableNames = getAvailableCommands()
      .map((cmd) => cmd.name)
      .join(', ');
    return {
      success: false,
      error: `Unknown command: ${command}. Available commands: ${availableNames}`,
      exitCode: ExitCode.USAGE_ERROR,
    };
  }
  return await entry.handler(args, ctx);
}
