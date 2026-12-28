/**
 * Checks that the hand-written shell completions offer the supported languages.
 *
 * @module test/completions
 */

import { test } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SUPPORTED_LANGUAGES } from '../src/types/global.ts';

// The number of lists is checked too, so that a reworded file cannot pass by matching nothing.
for (const { file, pattern, count } of [
  { file: '_algo-trainer', pattern: /\blanguages?(?:=|:)\(([^)]*)\)/g, count: 3 },
  { file: 'algo-trainer.bash', pattern: /\blanguages="([^"]*)"/g, count: 1 },
  { file: 'algo-trainer.fish', pattern: /-l language\b.* -a '([^']*)'/g, count: 1 },
]) {
  test(`completions/${file} offers exactly the supported languages`, async () => {
    const content = await readFile(join(import.meta.dir, '..', 'completions', file), 'utf8');
    const lists = Array.from(content.matchAll(pattern), (match) => match[1].split(' '));
    deepStrictEqual(
      lists,
      Array.from({ length: count }, () => [...SUPPORTED_LANGUAGES]),
    );
  });
}
