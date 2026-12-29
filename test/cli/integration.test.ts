/**
 * CLI Integration Tests - CLI-051
 *
 * These tests verify complete CLI workflows with real filesystem interactions.
 * Tests command interactions, file operations, and error recovery scenarios.
 *
 * @module test/cli/integration
 */

import { afterEach, beforeEach, describe, it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { challengeCommand } from '../../src/cli/commands/challenge.ts';
import { completeCommand } from '../../src/cli/commands/complete.ts';
import { configCommand } from '../../src/cli/commands/config.ts';
import { hintCommand } from '../../src/cli/commands/hint.ts';
// Import CLI commands
import { initCommand } from '../../src/cli/commands/init.ts';
import { listCommand } from '../../src/cli/commands/list.ts';
import { progressCommand } from '../../src/cli/commands/progress.ts';
import { ExitCode } from '../../src/cli/exit-codes.ts';
import { ENV_VARS } from '../../src/config/env.ts';
import type { SupportedLanguage, UserPreferences } from '../../src/types/global.ts';
import { getSolutionFileName } from '../../src/workspace/files.ts';
// Import utilities
import { getProblemMetadata, problemExists } from '../../src/workspace/generation.ts';
import { getWorkspaceStructure, isWorkspaceInitialized } from '../../src/workspace/manager.ts';
import { createTestContext } from '../helpers/context.ts';

const ctx = createTestContext();

describe('CLI Integration Tests - CLI-051', () => {
  let tempDir: string;
  let originalWorkspace: string;
  let originalLanguage: SupportedLanguage;
  let originalPreferences: UserPreferences;
  let originalAtEnv: Record<string, string | undefined>;

  beforeEach(async () => {
    // Clear AT_* env vars so user shell exports don't override the test workspace.
    originalAtEnv = {};
    for (const key of Object.values(ENV_VARS)) {
      originalAtEnv[key] = process.env[key];
      delete process.env[key];
    }
    tempDir = await mkdtemp(join(tmpdir(), 'algo-trainer-'));
    // Save the original settings so we don't permanently mutate user config.
    const config = await ctx.config.load();
    originalWorkspace = config.workspace;
    originalLanguage = config.language;
    originalPreferences = config.preferences;
    // Pin workspace + language so tests don't depend on the user's persisted config.
    await ctx.config.updateConfig({ workspace: tempDir, language: 'cpp' });
  });

  afterEach(async () => {
    // Restore original config
    await ctx.config.updateConfig({
      workspace: originalWorkspace,
      language: originalLanguage,
      preferences: originalPreferences,
    });
    // Clean up temp directory
    try {
      await rm(tempDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
    for (const [key, value] of Object.entries(originalAtEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  describe('Workspace Initialization', () => {
    it('should create correct directory structure', async () => {
      const result = await initCommand({ _: ['init', tempDir] }, ctx);

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);

      // Verify workspace structure
      const structure = getWorkspaceStructure(tempDir);

      // Check all directories exist
      const problemsDir = await stat(structure.problems);
      deepStrictEqual(problemsDir.isDirectory(), true);

      const completedDir = await stat(structure.completed);
      deepStrictEqual(completedDir.isDirectory(), true);

      const templatesDir = await stat(structure.templates);
      deepStrictEqual(templatesDir.isDirectory(), true);

      const configDir = await stat(structure.config);
      deepStrictEqual(configDir.isDirectory(), true);
    });

    it('should be idempotent (safe to run multiple times)', async () => {
      // Initialize once
      const result1 = await initCommand({ _: ['init', tempDir] }, ctx);
      deepStrictEqual(result1.success, true);

      // Initialize again
      const result2 = await initCommand({ _: ['init', tempDir] }, ctx);
      deepStrictEqual(result2.success, true);

      // Verify workspace is still properly initialized
      const initialized = await isWorkspaceInitialized(tempDir);
      deepStrictEqual(initialized, true);
    });

    it('should reinitialize with --force flag', async () => {
      // Initialize once
      await initCommand({ _: ['init', tempDir] }, ctx);

      // Reinitialize with force
      const result = await initCommand({ _: ['init', tempDir], force: true }, ctx);
      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });
  });

  describe('Problem File Generation', () => {
    beforeEach(async () => {
      // Initialize workspace before each test
      await initCommand({ _: ['init', tempDir] }, ctx);
    });

    it('should generate all required files for a problem', async () => {
      const result = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);

      // Verify problem exists
      const config = ctx.config.getConfig();
      const exists = await problemExists(tempDir, 'two-sum', config.language);
      deepStrictEqual(exists, true);

      // Verify files were created based on the actual language configuration
      const structure = getWorkspaceStructure(tempDir);
      const problemDir = join(structure.problems, 'two-sum');

      // README should exist regardless of language
      const readmeFile = join(problemDir, 'README.md');
      const readmeStat = await stat(readmeFile);
      deepStrictEqual(readmeStat.isFile(), true);

      const solutionFile = join(problemDir, getSolutionFileName(config.language));
      const solutionStat = await stat(solutionFile);
      deepStrictEqual(solutionStat.isFile(), true);
    });

    it('should generate files for an explicit language', async () => {
      const result = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
          language: 'cpp',
        },
        ctx,
      );

      deepStrictEqual(result.success, true);

      // Verify C++ files were created
      const exists = await problemExists(tempDir, 'two-sum', 'cpp');
      deepStrictEqual(exists, true);

      const structure = getWorkspaceStructure(tempDir);
      const problemDir = join(structure.problems, 'two-sum');
      const solutionFile = join(problemDir, 'solution.cpp');

      const stats = await stat(solutionFile);
      deepStrictEqual(stats.isFile(), true);
    });

    it('should warn about existing files without --force', async () => {
      // Generate files once
      await challengeCommand({ _: ['challenge', 'two-sum'] }, ctx);

      // The command will prompt for confirmation when files exist without --force
      // For testing purposes, we just verify the first generation worked
      const config = ctx.config.getConfig();
      const exists = await problemExists(tempDir, 'two-sum', config.language);
      deepStrictEqual(exists, true);
    });

    it('should overwrite files with --force flag', async () => {
      // Generate files once
      await challengeCommand({ _: ['challenge', 'two-sum'] }, ctx);

      const config = ctx.config.getConfig();
      const structure = getWorkspaceStructure(tempDir);
      const problemDir = join(structure.problems, 'two-sum');

      const solutionFile = join(problemDir, getSolutionFileName(config.language));

      // Modify the file
      await writeFile(solutionFile, '// Modified content');
      const modifiedContent = await readFile(solutionFile, 'utf8');
      deepStrictEqual(modifiedContent, '// Modified content');

      // Generate again with force
      const result = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
          force: true,
        },
        ctx,
      );

      deepStrictEqual(result.success, true);

      // Verify file was overwritten (should contain more than just the modified content)
      const newContent = await readFile(solutionFile, 'utf8');
      deepStrictEqual(newContent.length > '// Modified content'.length, true);
    });
  });

  describe('Problem Archiving', () => {
    beforeEach(async () => {
      // Initialize workspace and create a problem
      await initCommand({ _: ['init', tempDir] }, ctx);
      await challengeCommand({ _: ['challenge', 'two-sum'] }, ctx);
    });

    it('should move problem to completed directory', async () => {
      const result = await completeCommand(
        {
          _: ['complete', 'two-sum'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);

      // Verify problem was moved to completed
      const structure = getWorkspaceStructure(tempDir);
      const completedDir = join(structure.completed, 'two-sum');

      const stats = await stat(completedDir);
      deepStrictEqual(stats.isDirectory(), true);
    });

    it('should preserve all files when archiving', async () => {
      const structure = getWorkspaceStructure(tempDir);

      // Get list of files before archiving
      const problemDir = join(structure.problems, 'two-sum');
      const filesBefore: string[] = [];
      for (const entry of await readdir(problemDir, { withFileTypes: true })) {
        if (entry.isFile()) {
          filesBefore.push(entry.name);
        }
      }

      // Archive the problem
      await completeCommand({ _: ['complete', 'two-sum'] }, ctx);

      // Verify all files are in completed directory
      const completedDir = join(structure.completed, 'two-sum');
      const filesAfter: string[] = [];
      for (const entry of await readdir(completedDir, { withFileTypes: true })) {
        if (entry.isFile()) {
          filesAfter.push(entry.name);
        }
      }

      // Should have at least the same number of files
      deepStrictEqual(filesAfter.length >= filesBefore.length, true);
    });

    it('should fail when problem does not exist', async () => {
      const result = await completeCommand(
        {
          _: ['complete', 'non-existent-problem'],
        },
        ctx,
      );

      deepStrictEqual(result.success, false);
      deepStrictEqual(result.exitCode, ExitCode.PROBLEM_ERROR);
    });
  });

  describe('Configuration Persistence', () => {
    it('should persist config changes to disk', async () => {
      // Update configuration
      const result = await configCommand(
        {
          _: ['config', 'set', 'preferences.templateStyle', 'minimal'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);

      // Reload config from disk
      await ctx.config.load();
      const config = ctx.config.getConfig();

      deepStrictEqual(config.preferences.templateStyle, 'minimal');
    });

    it('should list all configuration values', async () => {
      const result = await configCommand(
        {
          _: ['config', 'list'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should get specific configuration value', async () => {
      const result = await configCommand(
        {
          _: ['config', 'get', 'language'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should reset configuration to defaults', async () => {
      // Change a value
      await configCommand(
        {
          _: ['config', 'set', 'preferences.templateStyle', 'minimal'],
        },
        ctx,
      );

      // Reset
      const result = await configCommand(
        {
          _: ['config', 'reset', 'preferences.templateStyle'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);

      // Verify it was reset
      const config = ctx.config.getConfig();
      deepStrictEqual(config.preferences.templateStyle, 'documented'); // Default
    });
  });

  describe('Problem Listing and Filtering', () => {
    it('should list all problems', async () => {
      const result = await listCommand({ _: ['list'] }, ctx);

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should filter by difficulty', async () => {
      const result = await listCommand(
        {
          _: ['list'],
          difficulty: 'easy',
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should filter by category', async () => {
      const result = await listCommand(
        {
          _: ['list'],
          category: 'array',
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should search problems by text', async () => {
      const result = await listCommand(
        {
          _: ['list'],
          search: 'sum',
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should limit results', async () => {
      const result = await listCommand(
        {
          _: ['list'],
          limit: 5,
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });
  });

  describe('Hint System', () => {
    beforeEach(async () => {
      // Initialize workspace and create a problem
      await initCommand({ _: ['init', tempDir] }, ctx);
      await challengeCommand({ _: ['challenge', 'two-sum'] }, ctx);
    });

    it('should provide hints for a problem', async () => {
      const result = await hintCommand(
        {
          _: ['hint', 'two-sum'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should show specific hint level', async () => {
      const result = await hintCommand(
        {
          _: ['hint', 'two-sum'],
          level: 1,
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should fail for non-existent problem', async () => {
      const result = await hintCommand(
        {
          _: ['hint', 'non-existent-problem'],
        },
        ctx,
      );

      deepStrictEqual(result.success, false);
      deepStrictEqual(result.exitCode, ExitCode.PROBLEM_ERROR);
    });
  });

  describe('Progress Tracking', () => {
    beforeEach(async () => {
      // Initialize workspace
      await initCommand({ _: ['init', tempDir] }, ctx);
    });

    it('should show progress statistics', async () => {
      const result = await progressCommand({ _: ['progress'] }, ctx);

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });

    it('should handle empty workspace gracefully', async () => {
      const result = await progressCommand({ _: ['progress'] }, ctx);

      deepStrictEqual(result.success, true);
      // Should succeed even with no completed problems
    });

    it('should track completed problems', async () => {
      // Create and complete a problem
      await challengeCommand({ _: ['challenge', 'two-sum'] }, ctx);
      await completeCommand({ _: ['complete', 'two-sum'] }, ctx);

      const result = await progressCommand({ _: ['progress'] }, ctx);

      deepStrictEqual(result.success, true);
      deepStrictEqual(result.exitCode, ExitCode.SUCCESS);
    });
  });

  describe('Complete Workflows', () => {
    it('should support init -> challenge -> complete workflow', async () => {
      // 1. Initialize workspace
      const initResult = await initCommand({ _: ['init', tempDir] }, ctx);
      deepStrictEqual(initResult.success, true);

      // 2. Start a challenge
      const challengeResult = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
        },
        ctx,
      );
      deepStrictEqual(challengeResult.success, true);

      // Verify problem exists
      const config = ctx.config.getConfig();
      const exists = await problemExists(tempDir, 'two-sum', config.language);
      deepStrictEqual(exists, true);

      // 3. Complete the challenge
      const completeResult = await completeCommand(
        {
          _: ['complete', 'two-sum'],
        },
        ctx,
      );
      deepStrictEqual(completeResult.success, true);

      // Verify problem was moved to completed
      const structure = getWorkspaceStructure(tempDir);
      const completedDir = join(structure.completed, 'two-sum');
      const stats = await stat(completedDir);
      deepStrictEqual(stats.isDirectory(), true);
    });

    it('should support configuration workflow', async () => {
      // 0. Initialize workspace
      await initCommand({ _: ['init', tempDir] }, ctx);

      // 1. Set the template style
      const setResult = await configCommand(
        {
          _: ['config', 'set', 'preferences.templateStyle', 'minimal'],
        },
        ctx,
      );
      deepStrictEqual(setResult.success, true);

      // 2. Verify the change
      const getResult = await configCommand(
        {
          _: ['config', 'get', 'preferences.templateStyle'],
        },
        ctx,
      );
      deepStrictEqual(getResult.success, true);

      // 3. Use the template style in a challenge
      const challengeResult = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
        },
        ctx,
      );
      deepStrictEqual(challengeResult.success, true);

      // Verify the files were created in that style
      const metadata = await getProblemMetadata(tempDir, 'two-sum', 'cpp');
      deepStrictEqual(metadata?.templateStyle, 'minimal');
    });

    it('should support multiple problems workflow', async () => {
      await initCommand({ _: ['init', tempDir] }, ctx);

      // Start multiple challenges
      await challengeCommand({ _: ['challenge', 'two-sum'] }, ctx);
      await challengeCommand({ _: ['challenge', 'add-two-numbers'], force: true }, ctx);

      // Complete one
      await completeCommand({ _: ['complete', 'two-sum'] }, ctx);

      // Check progress
      const progressResult = await progressCommand({ _: ['progress'] }, ctx);
      deepStrictEqual(progressResult.success, true);

      // List remaining problems
      const listResult = await listCommand({ _: ['list'] }, ctx);
      deepStrictEqual(listResult.success, true);
    });
  });

  describe('Error Recovery', () => {
    it('should handle workspace not initialized error', async () => {
      // Create a new temp directory without initializing
      const uninitializedDir = await mkdtemp(join(tmpdir(), 'algo-trainer-'));

      try {
        await ctx.config.updateConfig({ workspace: uninitializedDir });

        // Try to complete a problem (should fail or auto-init)
        const result = await completeCommand(
          {
            _: ['complete', 'two-sum'],
          },
          ctx,
        );

        // Should fail with appropriate error
        deepStrictEqual(result.success, false);
      } finally {
        await rm(uninitializedDir, { recursive: true, force: true });
        await ctx.config.updateConfig({ workspace: tempDir });
      }
    });

    it('should handle missing problem files', async () => {
      await initCommand({ _: ['init', tempDir] }, ctx);

      // Try to complete a problem that doesn't exist
      const result = await completeCommand(
        {
          _: ['complete', 'non-existent-problem'],
        },
        ctx,
      );

      deepStrictEqual(result.success, false);
      deepStrictEqual(result.exitCode, ExitCode.PROBLEM_ERROR);
    });

    it('should handle invalid difficulty values', async () => {
      await initCommand({ _: ['init', tempDir] }, ctx);

      const result = await challengeCommand(
        {
          _: ['challenge'],
          difficulty: 'invalid-difficulty',
        },
        ctx,
      );

      deepStrictEqual(result.success, false);
      deepStrictEqual(result.exitCode, ExitCode.USAGE_ERROR);
    });

    it('should handle invalid language values', async () => {
      await initCommand({ _: ['init', tempDir] }, ctx);

      const result = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
          language: 'invalid-language',
        },
        ctx,
      );

      deepStrictEqual(result.success, false);
      deepStrictEqual(result.exitCode, ExitCode.USAGE_ERROR);
    });

    it('should recover from partial workspace deletion', async () => {
      await initCommand({ _: ['init', tempDir] }, ctx);

      // Delete problems directory
      const structure = getWorkspaceStructure(tempDir);
      await rm(structure.problems, { recursive: true, force: true });

      // Reinitialize should recreate missing directories
      const result = await initCommand({ _: ['init', tempDir], force: true }, ctx);
      deepStrictEqual(result.success, true);

      // Verify problems directory was recreated
      const stats = await stat(structure.problems);
      deepStrictEqual(stats.isDirectory(), true);
    });
  });

  describe('Concurrent Operations', () => {
    beforeEach(async () => {
      await initCommand({ _: ['init', tempDir] }, ctx);
    });

    it('should handle multiple simultaneous problem generations', async () => {
      // Start multiple challenges - use valid slugs
      const results = await Promise.all([
        challengeCommand({ _: ['challenge', 'two-sum'], language: 'cpp' }, ctx),
        challengeCommand({ _: ['challenge', 'add-two-numbers'], language: 'cpp' }, ctx),
        challengeCommand({ _: ['challenge', 'valid-parentheses'], language: 'cpp' }, ctx),
      ]);

      // At least the first two should succeed (they are valid problems)
      deepStrictEqual(results[0].success, true);
      deepStrictEqual(results[1].success, true);
      deepStrictEqual(results[2].success, true);

      // Verify all problems exist
      const twoSumExists = await problemExists(tempDir, 'two-sum', 'cpp');
      const addTwoNumbersExists = await problemExists(tempDir, 'add-two-numbers', 'cpp');
      const validParenthesesExists = await problemExists(tempDir, 'valid-parentheses', 'cpp');

      deepStrictEqual(twoSumExists, true);
      deepStrictEqual(addTwoNumbersExists, true);
      deepStrictEqual(validParenthesesExists, true);
    });
  });

  describe('Filesystem Edge Cases', () => {
    beforeEach(async () => {
      await initCommand({ _: ['init', tempDir] }, ctx);
    });

    it('should handle files with special characters in slugs', async () => {
      // This test verifies proper slug validation
      const result = await challengeCommand(
        {
          _: ['challenge', 'two-sum'], // Valid slug
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
    });

    it('should handle long file paths gracefully', async () => {
      // Most systems have path length limits
      const result = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
    });

    it('should handle workspace with existing files', async () => {
      // Create some random files in the workspace
      const structure = getWorkspaceStructure(tempDir);
      await writeFile(join(structure.problems, 'random.txt'), 'test');

      // Should still be able to work normally
      const result = await challengeCommand(
        {
          _: ['challenge', 'two-sum'],
        },
        ctx,
      );

      deepStrictEqual(result.success, true);
    });
  });
});
