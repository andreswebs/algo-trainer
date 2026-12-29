/**
 * Tests for the solution runner.
 *
 * Only the language-agnostic helpers are unit-tested here; the cpp adapter
 * shells out to cmake and is exercised end-to-end by the manual smoke test
 * in CLAUDE.md, not by `bun test`.
 *
 * @module test/runner/runner
 */

import { test } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { WorkspaceError } from '../../src/error.ts';
import { diffStrings, outputMatches, runSolution } from '../../src/runner/runner.ts';
import type { SupportedLanguage } from '../../src/types/global.ts';
import { assertRejectsWith } from '../helpers/assert.ts';

// The commands reject these inputs earlier, or show only one comparison for each run.
test('diffStrings - returns empty string for identical inputs', () => {
  deepStrictEqual(diffStrings('a\nb\nc\n', 'a\nb\nc\n'), '');
  deepStrictEqual(diffStrings('', ''), '');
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
