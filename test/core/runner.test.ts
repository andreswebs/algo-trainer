/**
 * Tests for the solution runner.
 *
 * Only the language-agnostic helpers are unit-tested here; the cpp adapter
 * shells out to cmake and is exercised end-to-end by the manual smoke test
 * in CLAUDE.md, not by `bun test`.
 *
 * @module test/core/runner
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { diffStrings, outputMatches, runSolution } from '../../src/core/runner.ts';
import type { SupportedLanguage } from '../../src/types/global.ts';
import { WorkspaceError } from '../../src/utils/errors.ts';
import { assertRejectsWith } from '../helpers/assert.ts';

test('diffStrings - returns empty string for identical inputs', () => {
  deepStrictEqual(diffStrings('a\nb\nc\n', 'a\nb\nc\n'), '');
  deepStrictEqual(diffStrings('', ''), '');
});

test('diffStrings - flags differing lines with -/+ markers', () => {
  const out = diffStrings('a\nb\nc\n', 'a\nB\nc\n');
  ok(out.includes('  1: a'));
  ok(out.includes('- 2: b'));
  ok(out.includes('+ 2: B'));
  ok(out.includes('  3: c'));
});

test('diffStrings - handles length mismatches by padding with empty lines', () => {
  const out = diffStrings('one\ntwo\n', 'one\n');
  ok(out.includes('  1: one'));
  ok(out.includes('- 2: two'));
  ok(out.includes('+ 2: '));
});

test('runSolution - rejects unsupported languages with a WorkspaceError', async () => {
  await assertRejectsWith(
    () =>
      runSolution('cobol' as SupportedLanguage, {
        problemDir: '/tmp/does-not-exist',
        inputFile: '/tmp/does-not-exist/input.txt',
        rebuild: true,
      }),
    WorkspaceError,
    'Unsupported language: cobol',
  );
});

test('runSolution (cpp) - surfaces a clear error when the problem dir is missing files', async () => {
  const tmp = await mkdtemp(join(tmpdir(), 'algo-trainer-runner-'));
  try {
    // Empty directory — no CMakeLists.txt, no solution.cpp.
    await assertRejectsWith(
      () =>
        runSolution('cpp', {
          problemDir: tmp,
          inputFile: `${tmp}/input.txt`,
          rebuild: true,
        }),
      WorkspaceError,
      'Missing CMakeLists.txt',
    );
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});

test('outputMatches - accepts only the differences in order that the problem allows', () => {
  for (const [expected, actual, exact, any, nested] of [
    ['[0,1]\n', '[0,1]\n', true, true, true],
    ['[0,1]\n', '[1,0]\n', false, true, true],
    ['[[1,2],[3]]\n', '[[3],[1,2]]\n', false, true, true],
    ['[[1,2],[3]]\n', '[[3],[2,1]]\n', false, false, true],
    ['[1,1,2]\n', '[1,2,2]\n', false, false, false],
    ['[1]\n---\n[2]\n', '[2]\n---\n[1]\n', false, false, false],
    ['[1]\n---\n[2]\n', '[1]\n', false, false, false],
    ['["1"]\n', '[1]\n', false, false, false],
    ['[1,2]\n', 'debug\n[2,1]\n', false, false, false],
  ] as const) {
    const message = `${expected} against ${actual}`;
    deepStrictEqual(outputMatches(expected, actual, 'exact'), exact, message);
    deepStrictEqual(outputMatches(expected, actual, 'any'), any, message);
    deepStrictEqual(outputMatches(expected, actual, 'any-nested'), nested, message);
  }
});
