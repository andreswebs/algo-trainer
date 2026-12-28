/**
 * Checks that the hand-written shell completions offer the commands and the supported languages.
 *
 * @module test/completions
 */

import { test } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getAvailableCommands } from '../src/cli/commands/mod.ts';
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
