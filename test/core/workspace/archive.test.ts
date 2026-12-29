/**
 * Tests for problem archive operation (PMS-016)
 *
 * @module tests/core/workspace/archive
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { type ArchiveProblemOptions, archiveProblem } from '../../../src/core/workspace/archive.ts';
import { now } from '../../../src/utils/clock.ts';
import { WorkspaceError } from '../../../src/utils/errors.ts';
import { createDirectory, pathExists } from '../../../src/utils/fs.ts';
import { assertRejectsWith } from '../../helpers/assert.ts';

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

test('archiveProblem - moves problem from problems to completed', async () => {
  const workspace = await createTestWorkspace();
  try {
    await createTestProblem(workspace, 'two-sum');

    const options: ArchiveProblemOptions = {
      now,
      workspaceRoot: workspace,
      slug: 'two-sum',
      language: 'cpp',
    };

    const result = await archiveProblem(options);

    ok(result != null);
    deepStrictEqual(result.success, true);
    deepStrictEqual(result.collisionHandled, false);
    deepStrictEqual(result.from, join(workspace, 'problems', 'two-sum'));
    deepStrictEqual(result.archivedTo, join(workspace, 'completed', 'two-sum'));

    // Verify source no longer exists
    const sourceExists = await pathExists(join(workspace, 'problems', 'two-sum'));
    deepStrictEqual(sourceExists, false);

    // Verify destination exists
    const destExists = await pathExists(join(workspace, 'completed', 'two-sum'));
    deepStrictEqual(destExists, true);

    // Verify files were moved
    const solutionExists = await pathExists(
      join(workspace, 'completed', 'two-sum', 'solution.cpp'),
    );
    deepStrictEqual(solutionExists, true);
  } finally {
    await cleanupWorkspace(workspace);
  }
});

test('archiveProblem - handles collision with timestamp suffix by default', async () => {
  const workspace = await createTestWorkspace();
  try {
    await createTestProblem(workspace, 'two-sum');
    await createTestProblem(workspace, 'two-sum', true); // Already archived

    const options: ArchiveProblemOptions = {
      now,
      workspaceRoot: workspace,
      slug: 'two-sum',
      language: 'cpp',
    };

    const result = await archiveProblem(options);

    ok(result != null);
    deepStrictEqual(result.success, true);
    deepStrictEqual(result.collisionHandled, true);

    // Verify source no longer exists
    const sourceExists = await pathExists(join(workspace, 'problems', 'two-sum'));
    deepStrictEqual(sourceExists, false);

    // Verify original archived version still exists
    const originalExists = await pathExists(join(workspace, 'completed', 'two-sum'));
    deepStrictEqual(originalExists, true);

    // Verify new version exists with timestamp suffix
    const archivedPath = result.archivedTo;
    const archivedExists = await pathExists(archivedPath);
    deepStrictEqual(archivedExists, true);

    // Verify timestamp pattern in archived path
    const timestampPattern = /two-sum-\d{8}-\d{6}$/;
    deepStrictEqual(timestampPattern.test(archivedPath), true);
  } finally {
    await cleanupWorkspace(workspace);
  }
});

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

// =============================================================================
// Integration tests
// =============================================================================

test('multiple archive operations with timestamp collision handling', async () => {
  const workspace = await createTestWorkspace();
  try {
    // Create and archive three versions of the same problem
    for (let i = 0; i < 3; i++) {
      await createTestProblem(workspace, 'two-sum');
      const result = await archiveProblem({
        now,
        workspaceRoot: workspace,
        slug: 'two-sum',
        language: 'cpp',
      });
      deepStrictEqual(result.success, true);

      // First archive shouldn't have collision, others should
      if (i === 0) {
        deepStrictEqual(result.collisionHandled, false);
      } else {
        deepStrictEqual(result.collisionHandled, true);
      }

      // Delay to ensure different timestamps (1100ms to guarantee different seconds)
      await new Promise((resolve) => setTimeout(resolve, 1100));
    }

    // List archived problems
    const archived = await readdir(join(workspace, 'completed'));
    deepStrictEqual(archived.length, 3);

    // All should start with 'two-sum'
    for (const slug of archived) {
      deepStrictEqual(slug.startsWith('two-sum'), true);
    }
  } finally {
    await cleanupWorkspace(workspace);
  }
}, 15000);
