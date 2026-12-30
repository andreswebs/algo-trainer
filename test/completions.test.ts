/**
 * Checks that the hand-written shell completions offer the commands, their flags and the supported
 * languages, and that the help texts name the same flags.
 *
 * @module test/completions
 */

import { test } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getAvailableCommands, getCommandFlags } from '../src/cli/commands/mod.ts';
import { SUPPORTED_LANGUAGES } from '../src/types/global.ts';

const readCompletions = (file: string): Promise<string> =>
  readFile(join(import.meta.dir, '..', 'completions', file), 'utf8');

// The number of lists is checked too, so that a reworded file cannot pass by matching nothing.
for (const { file, pattern, count } of [
  { file: '_algo-trainer', pattern: /\blanguages?(?:=|:)\(([^)]*)\)/g, count: 5 },
  { file: 'algo-trainer.bash', pattern: /\blanguages="([^"]*)"/g, count: 1 },
  { file: 'algo-trainer.fish', pattern: /-l language\b.* -a '([^']*)'/g, count: 3 },
]) {
  test(`completions/${file} offers exactly the supported languages`, async () => {
    const content = await readCompletions(file);
    const lists = Array.from(content.matchAll(pattern), (match) => match[1].split(' '));
    deepStrictEqual(
      lists,
      Array.from({ length: count }, () => [...SUPPORTED_LANGUAGES]),
    );
  });
}

for (const { file, extract } of [
  {
    file: '_algo-trainer',
    extract: (content: string): string[] =>
      Array.from(
        (content.match(/\bcommands=\(\n([^)]*)\)/)?.[1] ?? '').matchAll(/'([\w-]+):/g),
        (match) => match[1],
      ),
  },
  {
    file: 'algo-trainer.bash',
    extract: (content: string): string[] =>
      content.match(/\bcommands="([^"]*)"/)?.[1].split(' ') ?? [],
  },
  {
    file: 'algo-trainer.fish',
    extract: (content: string): string[] =>
      Array.from(content.matchAll(/'__fish_use_subcommand' -a (\S+)/g), (match) => match[1]),
  },
]) {
  test(`completions/${file} offers exactly the available commands`, async () => {
    const offered = extract(await readCompletions(file));
    const available = getAvailableCommands().map(({ name }) => name);
    deepStrictEqual(offered.sort(), available.sort());
  });
}

const longNames = (command: string): string[] =>
  (getCommandFlags(command) ?? []).map(({ name, negatable }) => (negatable ? `no-${name}` : name));

for (const { name } of getAvailableCommands()) {
  // `help` and the `verbose` of `list` are global flags that the commands describe as well.
  const own = (flags: string[]): string[] =>
    flags.filter((flag) => flag !== 'help' && flag !== 'verbose').sort();

  test(`completions/algo-trainer.fish offers exactly the flags of ${name}`, async () => {
    const lines = (await readCompletions('algo-trainer.fish'))
      .split('\n')
      .filter((line) => line.includes(`'__fish_seen_subcommand_from ${name}'`));
    deepStrictEqual(
      own(lines.flatMap((line) => line.match(/ -l ([\w-]+)/)?.[1] ?? [])),
      longNames(name).sort(),
    );
  });

  if (name !== 'config') {
    test(`completions/algo-trainer.bash offers exactly the flags of ${name}`, async () => {
      const list = (await readCompletions('algo-trainer.bash')).match(
        new RegExp(`\\b${name}_flags="([^"]*)"`),
      );
      const flags = (list?.[1] ?? '').split(' ').filter((flag) => flag.startsWith('--'));
      deepStrictEqual(own(flags.map((flag) => flag.slice(2))), longNames(name).sort());
    });
  }

  test(`the help of ${name} names exactly its flags`, () => {
    // Not the recorded case: that one can hold the help text of the Rust program.
    const main = join(import.meta.dir, '..', 'src', 'main.ts');
    const { stderr: help } = spawnSync(process.execPath, [main, name, '--help'], {
      encoding: 'utf8',
    });
    const options = help.split('OPTIONS:')[1].split('EXAMPLES:')[0];
    deepStrictEqual(
      own(Array.from(options.matchAll(/^ +(?:-\w, )?--([\w-]+)/gm), (match) => match[1])),
      longNames(name).sort(),
    );
  });
}
