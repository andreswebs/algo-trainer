/**
 * Tests for configuration manager
 *
 * @module tests/config
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok, rejects } from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ENV_VARS } from '../src/cli/env.ts';
import { ExitCode, getExitCodeForError } from '../src/cli/exit-codes.ts';
import { ConfigManager } from '../src/config/manager.ts';
import { SUPPORTED_LANGUAGES } from '../src/types/global.ts';
import { ConfigError } from '../src/utils/errors.ts';

interface TestEnv {
  tempDir: string;
  cleanup: () => Promise<void>;
}

async function setupTestEnv(): Promise<TestEnv> {
  const tempDir = await mkdtemp(join(tmpdir(), 'algo-trainer-test-'));

  const xdgKeys = ['XDG_CONFIG_HOME', 'XDG_DATA_HOME', 'XDG_CACHE_HOME', 'XDG_STATE_HOME'];
  // Clear AT_* vars so the user's shell exports don't override the loaded config.
  const managedKeys = [...xdgKeys, ...Object.values(ENV_VARS)];
  const original: Record<string, string | undefined> = {};
  for (const key of managedKeys) {
    original[key] = process.env[key];
    delete process.env[key];
  }

  process.env.XDG_CONFIG_HOME = `${tempDir}/config`;
  process.env.XDG_DATA_HOME = `${tempDir}/data`;
  process.env.XDG_CACHE_HOME = `${tempDir}/cache`;
  process.env.XDG_STATE_HOME = `${tempDir}/state`;

  return {
    tempDir,
    cleanup: async (): Promise<void> => {
      for (const key of managedKeys) {
        const value = original[key];
        if (value === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = value;
        }
      }
      await rm(tempDir, { recursive: true, force: true });
    },
  };
}

test('ConfigManager - should create default config when none exists', async () => {
  const { cleanup } = await setupTestEnv();
  try {
    const manager = new ConfigManager();
    const config = await manager.load();

    deepStrictEqual(config.language, 'cpp');
    ok(config.version != null);
  } finally {
    await cleanup();
  }
});

test('ConfigManager - should load and save a file that still has the removed aiEnabled setting', async () => {
  const { tempDir, cleanup } = await setupTestEnv();
  try {
    const configPath = join(tempDir, 'custom.json');
    await writeFile(configPath, JSON.stringify({ language: 'cpp', aiEnabled: true }));
    process.env[ENV_VARS.CONFIG_PATH] = configPath;

    const manager = new ConfigManager();
    await manager.load();
    await manager.updateConfig({ workspace: '/w' });

    deepStrictEqual((await new ConfigManager().load()).workspace, '/w');
  } finally {
    await cleanup();
  }
});

test('ConfigManager - should explain how to fix an unsupported language without touching the file', async () => {
  const { tempDir, cleanup } = await setupTestEnv();
  try {
    const configPath = join(tempDir, 'custom.json');
    const content = '{ "language":"python",\n  "workspace": "/w" }\n';
    await writeFile(configPath, content);
    process.env[ENV_VARS.CONFIG_PATH] = configPath;

    await rejects(new ConfigManager().load(), (error: unknown) => {
      ok(error instanceof ConfigError);
      ok(error.message.includes('python'), error.message);
      ok(error.message.includes(configPath), error.message);
      ok(error.message.includes(SUPPORTED_LANGUAGES.join(', ')), error.message);
      ok(!/config (set|reset)/.test(error.message), error.message);
      deepStrictEqual(getExitCodeForError(error), ExitCode.CONFIG_ERROR);
      return true;
    });

    deepStrictEqual(await readFile(configPath, 'utf8'), content);
  } finally {
    await cleanup();
  }
});

test('ConfigManager - should not persist env overrides on update', async () => {
  const { tempDir, cleanup } = await setupTestEnv();
  try {
    const manager = new ConfigManager();
    await manager.load();

    process.env[ENV_VARS.WORKSPACE] = '/env/workspace';
    process.env[ENV_VARS.LANGUAGE] = 'cpp';
    process.env[ENV_VARS.TEMPLATE_STYLE] = 'minimal';
    await manager.load();

    await manager.updateConfig({ companies: ['acme'] });
    await manager.updatePreferences({ theme: 'dark' });

    const saved = JSON.parse(await readFile(`${tempDir}/config/algo-trainer/config.json`, 'utf8'));
    deepStrictEqual(saved.workspace, '');
    deepStrictEqual(saved.language, 'cpp');
    deepStrictEqual(saved.preferences.templateStyle, 'documented');
    deepStrictEqual(saved.companies, ['acme']);
    deepStrictEqual(saved.preferences.theme, 'dark');

    const effective = manager.getConfig();
    deepStrictEqual(effective.workspace, '/env/workspace');
    deepStrictEqual(effective.language, 'cpp');
    deepStrictEqual(effective.preferences.templateStyle, 'minimal');
    deepStrictEqual(effective.companies, ['acme']);
  } finally {
    await cleanup();
  }
});

test('ConfigManager - should keep env override effective after setting same key', async () => {
  const { tempDir, cleanup } = await setupTestEnv();
  try {
    process.env[ENV_VARS.TEMPLATE_STYLE] = 'comprehensive';
    const manager = new ConfigManager();
    await manager.load();

    await manager.updatePreferences({ templateStyle: 'minimal' });

    const saved = JSON.parse(await readFile(`${tempDir}/config/algo-trainer/config.json`, 'utf8'));
    deepStrictEqual(saved.preferences.templateStyle, 'minimal');
    deepStrictEqual(manager.getConfig().preferences.templateStyle, 'comprehensive');
  } finally {
    await cleanup();
  }
});

test('ConfigManager - should update configuration', async () => {
  const { cleanup } = await setupTestEnv();
  try {
    const manager = new ConfigManager();

    await manager.load();
    await manager.setLanguage('cpp');
    await manager.updateConfig({ companies: ['acme'] });

    const config = manager.getConfig();
    deepStrictEqual(config.language, 'cpp');
    deepStrictEqual(config.companies, ['acme']);
  } finally {
    await cleanup();
  }
});

test('Output utilities - setOutputOptions should update options', async () => {
  const { setOutputOptions, getOutputOptions, resetOutputOptions } = await import(
    '../src/utils/output.ts'
  );

  try {
    setOutputOptions({
      useColors: false,
      useEmoji: false,
      verbosity: 'quiet',
    });

    const options = getOutputOptions();
    deepStrictEqual(options.useColors, false);
    deepStrictEqual(options.useEmoji, false);
    deepStrictEqual(options.verbosity, 'quiet');
  } finally {
    resetOutputOptions();
  }
});

test('Output utilities - log functions should not throw', async () => {
  const {
    logSuccess,
    logError,
    logWarning,
    logInfo,
    logDebug,
    setOutputOptions,
    resetOutputOptions,
  } = await import('../src/utils/output.ts');

  try {
    setOutputOptions({
      useColors: false,
      useEmoji: false,
      verbosity: 'verbose',
    });

    // These should complete without throwing
    logSuccess('Test success message');
    logError('Test error message', 'with details');
    logWarning('Test warning message');
    logInfo('Test info message');
    logDebug('Test debug message');
  } finally {
    resetOutputOptions();
  }
});
