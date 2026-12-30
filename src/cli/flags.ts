/**
 * The flags of the program and of its commands, and the reading of a command line
 *
 * @module cli/flags
 */

import { type Args, parseArgs } from '@std/cli/parse-args';

export interface Flag {
  /** Long name, without the dashes */
  name: string;
  /** One-letter name */
  short?: string;
  /** A `text` or `count` flag needs a value; a count is a whole number from 1 */
  kind: 'boolean' | 'text' | 'count';
  /** The flag is on by default, and `--no-<name>` turns it off */
  negatable?: true;
}

const GLOBAL_FLAGS: readonly Flag[] = [
  { name: 'help', short: 'h', kind: 'boolean' },
  { name: 'version', short: 'v', kind: 'boolean' },
  { name: 'verbose', kind: 'boolean' },
  { name: 'quiet', kind: 'boolean' },
  { name: 'color', kind: 'boolean', negatable: true },
  { name: 'emoji', kind: 'boolean', negatable: true },
  { name: 'config', kind: 'text' },
];

interface CommandLine {
  args: Args;
  /** What is wrong with the flags, if anything */
  problem?: string;
}

function parse(input: string[], flags: readonly Flag[]): { args: Args; unknown: string[] } {
  const unknown: string[] = [];
  const names = (use: (flag: Flag) => boolean): string[] =>
    flags.filter(use).map(({ name }) => name);
  const args = parseArgs(input, {
    alias: Object.fromEntries(
      flags.flatMap(({ name, short }) => (short === undefined ? [] : [[short, name]])),
    ),
    boolean: names(({ kind }) => kind === 'boolean'),
    // Without this, text that looks like a number arrives as a number. `_` is the positional
    // arguments.
    string: ['_', ...names(({ kind }) => kind !== 'boolean')],
    negatable: names(({ negatable }) => negatable === true),
    default: Object.fromEntries(names(({ negatable }) => negatable === true).map((n) => [n, true])),
    unknown: (arg, key) => {
      if (key === undefined) return true;
      unknown.push(arg.split('=')[0]);
      return false;
    },
  });
  return { args, unknown };
}

function describeInvalidValue({ name, kind }: Flag, value: unknown): string | undefined {
  if (kind === 'boolean' || value === undefined) return undefined;
  const text = String(value);
  if (kind === 'count') {
    return /^0*[1-9]\d*$/.test(text)
      ? undefined
      : `--${name} requires a whole number from 1${text === '' ? '' : `, not "${text}"`}`;
  }
  return text.trim() === '' ? `--${name} requires a value` : undefined;
}

/**
 * Read a command line
 *
 * @param input - The arguments of the program
 * @param flagsOf - Gives the flags of a command, or undefined if there is no such command
 */
export function parseCommandLine(
  input: string[],
  flagsOf: (command: string) => readonly Flag[] | undefined,
): CommandLine {
  const command = parse(input, GLOBAL_FLAGS).args._[0];
  const commandFlags = command === undefined ? [] : flagsOf(String(command));
  if (!commandFlags) {
    return { args: parse(input, GLOBAL_FLAGS).args };
  }

  const flags = [...GLOBAL_FLAGS, ...commandFlags];
  const { args, unknown } = parse(input, flags);
  const problem =
    flags.map((flag) => describeInvalidValue(flag, args[flag.name])).find(Boolean) ??
    (unknown.length > 0 ? `Unknown flag: ${unknown[0]}` : undefined);
  return { args, ...(problem === undefined ? {} : { problem }) };
}
