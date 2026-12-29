/**
 * Compares the generated problem directories of all bundled problems with the golden files.
 * After an intended change, run `bun run generate-golden` and review the difference.
 *
 * @module test/golden
 */

import { beforeAll, describe, it } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  GOLDEN_DIR,
  generateProblemDirectories,
  HARNESS_HEADER,
  readTree,
} from '../scripts/generate-golden.ts';

describe('golden files', () => {
  let generated: Map<string, string>;
  let headers: [string, string][];
  let golden: Map<string, string>;

  beforeAll(async () => {
    const all = [...(await generateProblemDirectories())];
    const isHeader = ([file]: [string, string]): boolean => file.endsWith(`/${HARNESS_HEADER}`);
    generated = new Map(all.filter((entry) => !isHeader(entry)));
    headers = all.filter(isHeader);
    golden = await readTree(GOLDEN_DIR);
  });

  it('exist for exactly the generated files', () => {
    ok(generated.size > 0);
    deepStrictEqual([...golden.keys()].sort(), [...generated.keys()].sort());
  });

  it('have the generated content', () => {
    for (const [file, content] of generated) {
      deepStrictEqual(content, golden.get(file), file);
    }
  });

  it('leave out the harness header, which every directory has unchanged', async () => {
    const source = await readFile(
      join(import.meta.dir, '../src/data/templates/cpp/_shared', HARNESS_HEADER),
      'utf8',
    );
    const directories = new Set([...generated.keys()].map((file) => file.replace(/\/[^/]+$/, '')));
    deepStrictEqual(headers.length, directories.size);
    for (const [file, content] of headers) {
      deepStrictEqual(content, source, file);
    }
  });
});
