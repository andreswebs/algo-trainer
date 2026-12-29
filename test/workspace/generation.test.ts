/**
 * Tests for workspace file generation (PMS-015)
 *
 * @module test/workspace/generation
 */

import { test } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { WorkspaceError } from '../../src/error.ts';
import type { Problem } from '../../src/types/global.ts';
import { now } from '../../src/utils/clock.ts';
import {
  type GenerateProblemFilesOptions,
  generateProblemFiles,
  getProblemMetadata,
} from '../../src/workspace/generation.ts';
import { assertRejectsWith } from '../helpers/assert.ts';
import { TEMPLATES_DIR } from '../helpers/paths.ts';

// Test fixtures
const mockProblem: Problem = {
  id: 'test-001',
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'easy',
  description:
    'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
  examples: [
    {
      input: { nums: [2, 7, 11, 15], target: 9 },
      output: [0, 1],
      explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
    },
    {
      input: { nums: [3, 2, 4], target: 6 },
      output: [1, 2],
    },
  ],
  constraints: [
    '2 <= nums.length <= 10^4',
    '-10^9 <= nums[i] <= 10^9',
    'Only one valid answer exists.',
  ],
  hints: [
    'Use a hash map to store values you have seen.',
    'For each element, check if target - element exists in the map.',
  ],
  tags: ['array', 'hash-table'],
  companies: ['Amazon', 'Google', 'Microsoft'],
  leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
};

/**
 * Create a temporary workspace directory for testing
 */
async function createTempWorkspace(): Promise<string> {
  const tempDir = await mkdtemp(join(tmpdir(), 'algo-trainer-test-'));
  return tempDir;
}

/**
 * Clean up temporary workspace
 */
async function cleanupTempWorkspace(path: string): Promise<void> {
  try {
    await rm(path, { recursive: true, force: true });
  } catch {
    // Ignore cleanup errors
  }
}

// `challenge` never uses this policy.
test('generateProblemFiles - overwritePolicy error throws on existing files', async () => {
  const workspaceRoot = await createTempWorkspace();

  try {
    const options: GenerateProblemFilesOptions = {
      problem: mockProblem,
      workspaceRoot,
      language: 'cpp',
      templateStyle: 'minimal',
      templatesDir: TEMPLATES_DIR,
      now,
      overwritePolicy: 'skip',
    };

    // Generate files first time
    await generateProblemFiles(options);

    // Try to generate again with error policy
    const optionsWithError: GenerateProblemFilesOptions = {
      ...options,
      overwritePolicy: 'error',
    };

    await assertRejectsWith(
      async () => {
        await generateProblemFiles(optionsWithError);
      },
      WorkspaceError,
      'File already exists',
    );
  } finally {
    await cleanupTempWorkspace(workspaceRoot);
  }
});

// The commands look for the solution file first.
test('getProblemMetadata - returns null for non-existent problem', async () => {
  const workspaceRoot = await createTempWorkspace();

  try {
    const metadata = await getProblemMetadata(workspaceRoot, 'non-existent', 'cpp');

    deepStrictEqual(metadata, null);
  } finally {
    await cleanupTempWorkspace(workspaceRoot);
  }
});
