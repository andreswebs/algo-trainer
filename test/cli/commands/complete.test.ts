import { it, spyOn } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { challengeCommand } from '../../../src/cli/commands/challenge.ts';
import { completeCommand } from '../../../src/cli/commands/complete.ts';
import type { SupportedLanguage } from '../../../src/types/global.ts';
import { initWorkspace } from '../../../src/workspace/manager.ts';
import { createTestContext } from '../../helpers/context.ts';
import { WORKSPACE_DATA_DIR } from '../../helpers/paths.ts';

// With one supported language, no run of the program shows which source was used.
it('complete prefers the language of the flag to the configured one', async () => {
  const ctx = createTestContext();
  const workspace = await mkdtemp(join(tmpdir(), 'algo-trainer-'));
  try {
    await ctx.config.load();
    await ctx.config.updateConfig({ workspace });
    await initWorkspace(workspace, WORKSPACE_DATA_DIR);
    await challengeCommand({ _: ['challenge', 'two-sum'] }, ctx);
    spyOn(ctx.config, 'getConfig').mockReturnValue({
      ...ctx.config.getConfig(),
      language: 'cobol' as SupportedLanguage,
    });

    const result = await completeCommand({ _: ['complete', 'two-sum'], language: 'cpp' }, ctx);

    deepStrictEqual(result.success, true);
  } finally {
    await rm(workspace, { recursive: true, force: true });
  }
});
