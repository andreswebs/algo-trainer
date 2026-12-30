/**
 * Tests for ProblemManager
 *
 * @module test/problem/manager
 */

import { test } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ProblemError } from '../../src/error.ts';
import { ProblemManager } from '../../src/problem/manager.ts';
import type { RawProblemJson } from '../../src/problem/types.ts';
import { assertThrowsWith } from '../helpers/assert.ts';
import { createTestContext } from '../helpers/context.ts';

const ctx = createTestContext();

const PROBLEM_1: RawProblemJson = {
  id: '1',
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'easy',
  description: 'Find two numbers that add up to target.',
  examples: [
    {
      input: { nums: [2, 7, 11, 15], target: 9 },
      output: [0, 1],
    },
  ],
  tags: ['array', 'hash-table'],
  companies: ['Amazon', 'Google'],
};

const PROBLEM_2: RawProblemJson = {
  id: '2',
  slug: 'reverse-string',
  title: 'Reverse String',
  difficulty: 'easy',
  description: 'Reverse a string.',
  examples: [
    {
      input: { s: 'hello' },
      output: 'olleh',
    },
  ],
  tags: ['string', 'two-pointers'],
  companies: ['Facebook'],
};

const PROBLEM_3: RawProblemJson = {
  id: '3',
  slug: 'hard-problem',
  title: 'Hard Problem',
  difficulty: 'hard',
  description: 'A very hard problem',
  tags: ['dp', 'graph'],
  companies: ['Google'],
  examples: [
    {
      input: { n: 5 },
      output: 120,
    },
  ],
  constraints: [],
  hints: [],
};

// Helper to create test directories
async function createTestProblemsDirectory(problems: RawProblemJson[]): Promise<string> {
  const tempDir = await mkdtemp(join(tmpdir(), 'manager-test-builtin-'));

  for (const problem of problems) {
    const filePath = join(tempDir, `${problem.slug}.json`);
    await writeFile(filePath, JSON.stringify(problem));
  }

  return tempDir;
}

// No command uses these filters, orders and pages, or adds, changes or removes a problem.
test('ProblemManager.list - filters by all of several tags', async () => {
  const builtInDir = await createTestProblemsDirectory([PROBLEM_1, PROBLEM_2, PROBLEM_3]);

  try {
    const manager = new ProblemManager({
      logger: ctx.logger,
      builtInPath: builtInDir,
      loadCustomProblems: false,
    });
    await manager.init();

    const resultAll = manager.list({
      tags: ['array', 'hash-table'],
      tagMatchMode: 'all',
    });
    deepStrictEqual(resultAll.total, 1);
    deepStrictEqual(resultAll.problems[0].slug, 'two-sum');
  } finally {
    await rm(builtInDir, { recursive: true, force: true });
  }
});

test('ProblemManager.list - filters by companies', async () => {
  const builtInDir = await createTestProblemsDirectory([PROBLEM_1, PROBLEM_2, PROBLEM_3]);

  try {
    const manager = new ProblemManager({
      logger: ctx.logger,
      builtInPath: builtInDir,
      loadCustomProblems: false,
    });
    await manager.init();

    const result = manager.list({ companies: ['Google'] });
    // Should match PROBLEM_1 and PROBLEM_3 which both have Google
    deepStrictEqual(result.total, 2);
  } finally {
    await rm(builtInDir, { recursive: true, force: true });
  }
});

test('ProblemManager.list - sorting', async () => {
  const builtInDir = await createTestProblemsDirectory([PROBLEM_1, PROBLEM_2, PROBLEM_3]);

  try {
    const manager = new ProblemManager({
      logger: ctx.logger,
      builtInPath: builtInDir,
      loadCustomProblems: false,
    });
    await manager.init();

    const sorted = manager.list({
      sort: { field: 'difficulty', direction: 'asc' },
    });
    // easy -> easy -> hard
    deepStrictEqual(sorted.problems[0].difficulty, 'easy');
    deepStrictEqual(sorted.problems[1].difficulty, 'easy');
    deepStrictEqual(sorted.problems[2].difficulty, 'hard');

    const sortedDesc = manager.list({
      sort: { field: 'difficulty', direction: 'desc' },
    });
    deepStrictEqual(sortedDesc.problems[0].difficulty, 'hard');
  } finally {
    await rm(builtInDir, { recursive: true, force: true });
  }
});

test('ProblemManager.list - pagination', async () => {
  const builtInDir = await createTestProblemsDirectory([PROBLEM_1, PROBLEM_2, PROBLEM_3]);

  try {
    const manager = new ProblemManager({
      logger: ctx.logger,
      builtInPath: builtInDir,
      loadCustomProblems: false,
    });
    await manager.init();

    const page1 = manager.list({ limit: 2, offset: 0 });
    deepStrictEqual(page1.problems.length, 2);
    deepStrictEqual(page1.hasMore, true);

    const page2 = manager.list({ limit: 2, offset: 2 });
    deepStrictEqual(page2.problems.length, 1);
    deepStrictEqual(page2.hasMore, false);
  } finally {
    await rm(builtInDir, { recursive: true, force: true });
  }
});

test('ProblemManager - throws error when not initialized', () => {
  const manager = new ProblemManager({
    logger: ctx.logger,
    loadCustomProblems: false,
  });

  // Should throw when calling methods before init()
  assertThrowsWith(
    () => {
      manager.getById('1');
    },
    ProblemError,
    'not initialized',
  );
});

test('ProblemManager.list - company filtering with "all" match mode', async () => {
  const builtInDir = await createTestProblemsDirectory([PROBLEM_1, PROBLEM_2, PROBLEM_3]);

  try {
    const manager = new ProblemManager({
      logger: ctx.logger,
      builtInPath: builtInDir,
      loadCustomProblems: false,
    });
    await manager.init();

    // Test 'all' mode - should only match problems with both companies
    const resultAll = manager.list({
      companies: ['Amazon', 'Google'],
      companyMatchMode: 'all',
    });
    deepStrictEqual(resultAll.total, 1);
    deepStrictEqual(resultAll.problems[0].slug, 'two-sum');

    // Test 'any' mode (default)
    const resultAny = manager.list({
      companies: ['Amazon', 'Google'],
    });
    // Should match PROBLEM_1 (has both) and PROBLEM_3 (has Google)
    deepStrictEqual(resultAny.total, 2);
  } finally {
    await rm(builtInDir, { recursive: true, force: true });
  }
});

test('ProblemManager.list - pagination edge cases', async () => {
  const builtInDir = await createTestProblemsDirectory([PROBLEM_1, PROBLEM_2, PROBLEM_3]);

  try {
    const manager = new ProblemManager({
      logger: ctx.logger,
      builtInPath: builtInDir,
      loadCustomProblems: false,
    });
    await manager.init();

    // Test offset beyond total results
    const beyondEnd = manager.list({ limit: 5, offset: 10 });
    deepStrictEqual(beyondEnd.problems.length, 0);
    deepStrictEqual(beyondEnd.total, 3);
    deepStrictEqual(beyondEnd.hasMore, false);

    // Test limit larger than total
    const largeLimit = manager.list({ limit: 100 });
    deepStrictEqual(largeLimit.problems.length, 3);
    deepStrictEqual(largeLimit.hasMore, false);

    // Test offset at exact end
    const atEnd = manager.list({ limit: 2, offset: 3 });
    deepStrictEqual(atEnd.problems.length, 0);
    deepStrictEqual(atEnd.hasMore, false);
  } finally {
    await rm(builtInDir, { recursive: true, force: true });
  }
});

test('ProblemManager.list - sorting by different fields', async () => {
  const builtInDir = await createTestProblemsDirectory([PROBLEM_1, PROBLEM_2, PROBLEM_3]);

  try {
    const manager = new ProblemManager({
      logger: ctx.logger,
      builtInPath: builtInDir,
      loadCustomProblems: false,
    });
    await manager.init();

    // Sort by title ascending
    const byTitleAsc = manager.list({
      sort: { field: 'title', direction: 'asc' },
    });
    deepStrictEqual(byTitleAsc.problems[0].title, 'Hard Problem');
    deepStrictEqual(byTitleAsc.problems[2].title, 'Two Sum');

    // Sort by title descending
    const byTitleDesc = manager.list({
      sort: { field: 'title', direction: 'desc' },
    });
    deepStrictEqual(byTitleDesc.problems[0].title, 'Two Sum');
    deepStrictEqual(byTitleDesc.problems[2].title, 'Hard Problem');

    // Sort by difficulty descending
    const byDiffDesc = manager.list({
      sort: { field: 'difficulty', direction: 'desc' },
    });
    deepStrictEqual(byDiffDesc.problems[0].difficulty, 'hard');
  } finally {
    await rm(builtInDir, { recursive: true, force: true });
  }
});
