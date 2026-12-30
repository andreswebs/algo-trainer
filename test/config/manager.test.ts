import { afterEach, beforeEach, describe, it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ENV_VARS } from '../../src/config/env.ts';
import { createTestContext } from '../helpers/context.ts';

// A run of the program changes the configuration once and ends, so no case reads it afterwards.
describe('ConfigManager after a change in the same process', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'algo-trainer-'));
    process.env[ENV_VARS.CONFIG_PATH] = join(tempDir, 'config.json');
  });

  afterEach(async () => {
    delete process.env[ENV_VARS.CONFIG_PATH];
    delete process.env[ENV_VARS.TEMPLATE_STYLE];
    await rm(tempDir, { recursive: true, force: true });
  });

  it('returns the new values', async () => {
    const { config } = createTestContext();
    await config.load();
    await config.updateConfig({ language: 'cpp' });
    await config.updateConfig({ companies: ['acme'] });

    deepStrictEqual(config.getConfig().language, 'cpp');
    deepStrictEqual(config.getConfig().companies, ['acme']);
  });

  it('still returns the value of the environment for a key that it overrides', async () => {
    process.env[ENV_VARS.TEMPLATE_STYLE] = 'comprehensive';
    const { config } = createTestContext();
    await config.load();
    await config.updatePreferences({ templateStyle: 'minimal' });

    deepStrictEqual(config.getConfig().preferences.templateStyle, 'comprehensive');
  });
});
