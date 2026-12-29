/**
 * State belongs to the `Context` that `main` builds, so no file in `src/` keeps any at module
 * level. Constant tables with content are not state.
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const SRC = join(import.meta.dir, '..', 'src');

// Biome formats src/, so a declaration that starts in the first column is at module level.
const STATE = [
  /^(?:export )?(?:let|var)\s/,
  /^(?:export )?const\s.*?\s=\s*(?:new\s|(?:Map|Set)\(|\[\]|\{\})/,
];

test('no file in src/ holds state at module level', async () => {
  const files = (await readdir(SRC, { recursive: true })).filter((file) => file.endsWith('.ts'));
  ok(files.length > 30, `only ${files.length} files found`);

  const found: string[] = [];
  for (const file of files) {
    const lines = (await readFile(join(SRC, file), 'utf8')).split('\n');
    lines.forEach((line, index) => {
      if (STATE.some((pattern) => pattern.test(line))) {
        found.push(`${file}:${index + 1}: ${line}`);
      }
    });
  }

  deepStrictEqual(found, []);
});
