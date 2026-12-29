/**
 * Tests for problem archive operation (PMS-016)
 *
 * @module test/workspace/archive
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { WorkspaceError } from '../../src/error.ts';
import { now } from '../../src/utils/clock.ts';
import { createDirectory, pathExists } from '../../src/utils/fs.ts';
import { type ArchiveProblemOptions, archiveProblem } from '../../src/workspace/archive.ts';
import { assertRejectsWith } from '../helpers/assert.ts';

// =============================================================================
// Test Setup and Helpers
// =============================================================================

/**
 * Create a temporary test workspace
 */
async function createTestWorkspace(): Promise<string> {
  const tempDir = await mkdtemp(join(tmpdir(), 'algo-trainer-test-'));
  const workspace = join(tempDir, 'workspace');

  // Create workspace structure
  await createDirectory(join(workspace, 'problems'));
  await createDirectory(join(workspace, 'completed'));
  await createDirectory(join(workspace, 'templates'));
  await createDirectory(join(workspace, 'config'));

  return workspace;
}

/**
 * Create a test problem directory with files
 */
async function createTestProblem(
  workspaceRoot: string,
  slug: string,
  inCompleted = false,
): Promise<void> {
  const baseDir = inCompleted ? 'completed' : 'problems';
  const problemDir = join(workspaceRoot, baseDir, slug);

  await createDirectory(problemDir);

  // Create some test files
  await writeFile(join(problemDir, 'solution.cpp'), '// Solution code');
  await writeFile(join(problemDir, 'solution_test.ts'), '// Test code');
  await writeFile(join(problemDir, 'README.md'), '# Problem');
  await writeFile(
    join(problemDir, '.problem.json'),
    JSON.stringify({
      problemId: slug,
      slug,
      language: 'cpp',
      generatedAt: new Date().toISOString(),
    }),
  );
}

/**
 * Clean up temporary directory
 */
async function cleanupWorkspace(workspace: string): Promise<void> {
  try {
    const tempDir = join(workspace, '..');
    await rm(tempDir, { recursive: true, force: true });
  } catch (_error) {
    // Ignore cleanup errors
  }
}

// =============================================================================
// archiveProblem tests
// =============================================================================

// `complete` always adds a timestamp on a collision, and checks first that the problem exists.
test('archiveProblem - overwrites when collision strategy is overwrite', async () => {
  const workspace = await createTestWorkspace();
  try {
    await createTestProblem(workspace, 'two-sum');
    await createTestProblem(workspace, 'two-sum', true); // Already archived

    const options: ArchiveProblemOptions = {
      now,
      workspaceRoot: workspace,
      slug: 'two-sum',
      language: 'cpp',
      onCollision: 'overwrite',
    };

    const result = await archiveProblem(options);

    ok(result != null);
    deepStrictEqual(result.success, true);
    deepStrictEqual(result.collisionHandled, false);
    deepStrictEqual(result.archivedTo, join(workspace, 'completed', 'two-sum'));

    // Verify only one version exists
    const entries: string[] = [];
    for (const entry of await readdir(join(workspace, 'completed'), { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name.startsWith('two-sum')) {
        entries.push(entry.name);
      }
    }
    deepStrictEqual(entries.length, 1);
    deepStrictEqual(entries[0], 'two-sum');
  } finally {
    await cleanupWorkspace(workspace);
  }
});

test('archiveProblem - throws error when collision strategy is error', async () => {
  const workspace = await createTestWorkspace();
  try {
    await createTestProblem(workspace, 'two-sum');
    await createTestProblem(workspace, 'two-sum', true); // Already archived

    const options: ArchiveProblemOptions = {
      now,
      workspaceRoot: workspace,
      slug: 'two-sum',
      language: 'cpp',
      onCollision: 'error',
    };

    await assertRejectsWith(
      async () => await archiveProblem(options),
      WorkspaceError,
      'Archived problem already exists',
    );

    // Verify source still exists (move didn't happen)
    const sourceExists = await pathExists(join(workspace, 'problems', 'two-sum'));
    deepStrictEqual(sourceExists, true);
  } finally {
    await cleanupWorkspace(workspace);
  }
});

test('archiveProblem - throws error if problem does not exist', async () => {
  const workspace = await createTestWorkspace();
  try {
    const options: ArchiveProblemOptions = {
      now,
      workspaceRoot: workspace,
      slug: 'nonexistent',
      language: 'cpp',
    };

    await assertRejectsWith(
      async () => await archiveProblem(options),
      WorkspaceError,
      'Problem not found in active directory',
    );
  } finally {
    await cleanupWorkspace(workspace);
  }
});
