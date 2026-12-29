import { it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { challengeCommand } from '../../src/cli/commands/challenge.ts';
import { problemExists } from '../../src/workspace/generation.ts';
import { initWorkspace } from '../../src/workspace/manager.ts';
import { createTestContext } from '../helpers/context.ts';
import { WORKSPACE_DATA_DIR } from '../helpers/paths.ts';

it('generates several problems at the same time in one workspace', async () => {
  const ctx = createTestContext();
  const workspace = await mkdtemp(join(tmpdir(), 'algo-trainer-'));
  const slugs = ['two-sum', 'add-two-numbers', 'valid-parentheses'];
  try {
    await ctx.config.load();
    await ctx.config.updateConfig({ workspace });
    await initWorkspace(workspace, WORKSPACE_DATA_DIR);

    const results = await Promise.all(
      slugs.map((slug) => challengeCommand({ _: ['challenge', slug] }, ctx)),
    );

    deepStrictEqual(
      results.map((result) => result.success),
      [true, true, true],
    );
    for (const slug of slugs) {
      deepStrictEqual(await problemExists(workspace, slug, 'cpp'), true, slug);
    }
  } finally {
    await rm(workspace, { recursive: true, force: true });
  }
});
