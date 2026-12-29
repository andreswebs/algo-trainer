import { it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resolveRunLanguage } from '../../../src/cli/commands/run.ts';
import type { SupportedLanguage } from '../../../src/types/global.ts';

// With one supported language, no run of the program shows which source was used.
it('run prefers the language of the problem folder to the configured one', async () => {
  const problemDir = await mkdtemp(join(tmpdir(), 'algo-trainer-'));
  try {
    await writeFile(join(problemDir, '.problem.json'), '{ "slug": "two-sum", "language": "cpp" }');

    const language = await resolveRunLanguage(problemDir, undefined, 'cobol' as SupportedLanguage);

    deepStrictEqual(language, 'cpp');
  } finally {
    await rm(problemDir, { recursive: true, force: true });
  }
});
