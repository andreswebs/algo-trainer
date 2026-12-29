/**
 * Tests for template rendering system
 *
 * @module test/template/templates
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok, rejects } from 'node:assert/strict';
import { TemplateError } from '../../src/error.ts';
import type { TemplateKind } from '../../src/language/types.ts';
import {
  formatExamples,
  formatExamplesAsLCInput,
  formatExamplesAsLCOutput,
  formatLCValue,
  renderTemplate,
  replacePlaceholders,
  resolveSignature,
  resolveTemplatePath,
  slugToFunctionName,
  type TemplateContext,
} from '../../src/template/templates.ts';
import type { Problem, SupportedLanguage } from '../../src/types/global.ts';
import { now } from '../../src/utils/clock.ts';
import { assertRejectsWith, assertThrowsWith } from '../helpers/assert.ts';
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

const _mockTemplateConfig = {
  language: 'cpp' as const,
  style: 'minimal' as const,
  includeImports: true,
  includeTypes: true,
  includeExample: false,
};

// These inputs occur in no bundled problem and no template. The golden files cover the others.
test('slugToFunctionName - converts kebab-case to camelCase', () => {
  deepStrictEqual(slugToFunctionName('two-sum'), 'twoSum');
  deepStrictEqual(slugToFunctionName('longest-substring'), 'longestSubstring');
  deepStrictEqual(slugToFunctionName('reverse-linked-list'), 'reverseLinkedList');
});

test('slugToFunctionName - handles single word', () => {
  deepStrictEqual(slugToFunctionName('reverse'), 'reverse');
  deepStrictEqual(slugToFunctionName('palindrome'), 'palindrome');
});

test('slugToFunctionName - handles numbers in slug', () => {
  deepStrictEqual(slugToFunctionName('3sum'), 'threeSum');
  deepStrictEqual(slugToFunctionName('4sum-ii'), 'fourSumIi');
  deepStrictEqual(slugToFunctionName('number-1-problem'), 'numberOneProblem');
});

test('formatExamples - handles empty examples array', () => {
  const problem: Problem = {
    ...mockProblem,
    examples: [],
  };

  const formatted = formatExamples(problem);
  deepStrictEqual(formatted, 'No examples provided.');
});

test('replacePlaceholders - indents every line of a value placed alone on an indented line', () => {
  const content = 'class A:\n    {{BODY}}\n    pass\n';
  const values = { BODY: '# one\n\n# two' };

  const result = replacePlaceholders(content, values);
  deepStrictEqual(result, 'class A:\n    # one\n\n    # two\n    pass\n');
});

test('replacePlaceholders - repeats a line comment marker on every line of a value', () => {
  const content = '  //! {{BODY}}\n/// {{BODY}}\n// {{BODY}}\n';
  const values = { BODY: 'one\n\ntwo' };

  const result = replacePlaceholders(content, values);
  deepStrictEqual(
    result,
    '  //! one\n  //!\n  //! two\n/// one\n///\n/// two\n// one\n//\n// two\n',
  );
});

test('replacePlaceholders - leaves a markdown heading placeholder alone', () => {
  const content = '# {{BODY}}';
  const values = { BODY: 'one\ntwo' };

  deepStrictEqual(replacePlaceholders(content, values), '# one\ntwo');
});

test('replacePlaceholders - leaves continuation lines alone when the placeholder follows text', () => {
  const content = 'Examples: {{BODY}}';
  const values = { BODY: 'one\ntwo' };

  const result = replacePlaceholders(content, values);
  deepStrictEqual(result, 'Examples: one\ntwo');
});

test('replacePlaceholders - throws on unknown placeholder by default', () => {
  assertThrowsWith(
    () => replacePlaceholders('Title: {{UNKNOWN}}', { TITLE: 'Test' }),
    TemplateError,
    'UNKNOWN',
  );
});

test('replacePlaceholders - allows unknown placeholders when specified', () => {
  const content = 'Title: {{TITLE}}, Unknown: {{UNKNOWN}}';
  const values = { TITLE: 'Test' };

  const result = replacePlaceholders(content, values, true);
  deepStrictEqual(result, 'Title: Test, Unknown: {{UNKNOWN}}');
});

test('resolveTemplatePath - throws error for non-existent template', async () => {
  await assertRejectsWith(
    async () => {
      await resolveTemplatePath(TEMPLATES_DIR, 'cpp', 'minimal', 'nonexistent' as TemplateKind);
    },
    TemplateError,
    'Template file not found',
  );
});

test('renderTemplate - handles rendering errors gracefully', async () => {
  const context: TemplateContext = {
    problem: mockProblem,
    config: {
      language: 'invalid' as SupportedLanguage,
      style: 'minimal',
      includeImports: true,
      includeTypes: true,
      includeExample: false,
    },
    templatesDir: TEMPLATES_DIR,
    now,
  };

  await rejects(async () => {
    await renderTemplate(context, 'solution');
  }, TemplateError);
});

test('slugToFunctionName - handles complex edge cases', () => {
  // Edge cases for function name generation
  deepStrictEqual(slugToFunctionName('a'), 'a');
  deepStrictEqual(slugToFunctionName('a-b-c-d-e'), 'aBCDE');
  deepStrictEqual(slugToFunctionName('123-test'), 'oneTwoThreeTest');
  deepStrictEqual(slugToFunctionName('test-123'), 'testOneTwoThree');
});

test('formatLCValue - encodes primitives in LeetCode wire format', () => {
  deepStrictEqual(formatLCValue(42), '42');
  deepStrictEqual(formatLCValue(-1), '-1');
  deepStrictEqual(formatLCValue(0), '0');
  deepStrictEqual(formatLCValue(true), 'true');
  deepStrictEqual(formatLCValue(false), 'false');
  deepStrictEqual(formatLCValue('hello'), '"hello"');
  deepStrictEqual(formatLCValue(''), '""');
  deepStrictEqual(formatLCValue(null), 'null');
});

test('formatLCValue - encodes arrays without spaces and recurses', () => {
  deepStrictEqual(formatLCValue([]), '[]');
  deepStrictEqual(formatLCValue([1, 2, 3]), '[1,2,3]');
  deepStrictEqual(
    formatLCValue([
      [1, 2],
      [3, 4],
    ]),
    '[[1,2],[3,4]]',
  );
  deepStrictEqual(formatLCValue(['a', 'b']), '["a","b"]');
  // null entries are used in TreeNode array literals
  deepStrictEqual(formatLCValue([1, null, 2, 3]), '[1,null,2,3]');
});

test('formatLCValue - throws for unsupported types', () => {
  // Bare objects are not valid wire-format input.
  let threw = false;
  try {
    formatLCValue({ foo: 'bar' });
  } catch {
    threw = true;
  }
  deepStrictEqual(threw, true);
});

test('formatExamplesAsLCInput - returns empty string when there are no examples', () => {
  const empty: Problem = {
    ...mockProblem,
    examples: [],
  };
  deepStrictEqual(formatExamplesAsLCInput(empty), '');
});

test('formatExamplesAsLCOutput - returns empty string for problems without examples', () => {
  const empty: Problem = { ...mockProblem, examples: [] };
  deepStrictEqual(formatExamplesAsLCOutput(empty), '');
});

test('resolveSignature - treats whitespace-only signature as missing', () => {
  const problem: Problem = {
    ...mockProblem,
    signatures: { cpp: '   ' },
  };
  ok(resolveSignature(problem, 'cpp').includes('auto twoSum'));
});

test('renderTemplate - uses custom placeholders when provided', async () => {
  const context: TemplateContext = {
    problem: mockProblem,
    config: {
      language: 'cpp',
      style: 'comprehensive',
      includeImports: true,
      includeTypes: true,
      includeExample: false,
    },
    templatesDir: TEMPLATES_DIR,
    now,
    customPlaceholders: {
      DATE: '2025-01-14',
    },
  };

  const rendered = await renderTemplate(context, 'solution');

  // Custom placeholder should override default
  ok(rendered.includes('2025-01-14'));
});
