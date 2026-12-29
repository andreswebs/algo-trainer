import { describe, it } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import {
  formatProblemSummary,
  requireProblemManager,
  resolveProblem,
} from '../../../src/cli/commands/shared.ts';
import type { Problem } from '../../../src/types/global.ts';
import { createTestContext } from '../../helpers/context.ts';

// No command passes these inputs, so no run of the program shows the results.
describe('shared command helpers', () => {
  const problem: Problem = {
    id: '1',
    slug: 'long',
    title: 'Long',
    difficulty: 'easy',
    description: 'word '.repeat(50).trim(),
    examples: [],
    constraints: [],
    hints: [],
    tags: [],
  };

  it('finds no problem without an identifier', async () => {
    const manager = await requireProblemManager(createTestContext());
    deepStrictEqual(resolveProblem(undefined, manager), null);
  });

  it('shows the whole description in a verbose summary', () => {
    ok(formatProblemSummary(problem, { verbose: true }).includes(problem.description));
  });

  it('leaves out the example count of a problem without examples', () => {
    ok(!formatProblemSummary(problem).includes('Examples:'));
  });
});
