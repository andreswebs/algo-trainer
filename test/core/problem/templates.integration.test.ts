/**
 * Integration tests for template rendering with real template files
 *
 * These tests verify that the template renderer works correctly with
 * actual template files from src/data/templates/
 *
 * @module test/core/problem/templates.integration
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import {
  renderAllTemplates,
  renderTemplate,
  resolveTemplatePath,
  type TemplateContext,
} from '../../../src/core/problem/templates.ts';
import { type Problem, SUPPORTED_LANGUAGES } from '../../../src/types/global.ts';
import { now } from '../../../src/utils/clock.ts';
import { TEMPLATES_DIR } from '../../helpers/paths.ts';

// Test problem with comprehensive data
const testProblem: Problem = {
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
  ],
  constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9'],
  hints: ['Use a hash map to store values you have seen.'],
  tags: ['array', 'hash-table'],
  companies: ['Amazon', 'Google'],
  leetcodeUrl: 'https://leetcode.com/problems/two-sum/',
};

test('resolveTemplatePath - resolves existing C++ minimal template', async () => {
  const path = await resolveTemplatePath(TEMPLATES_DIR, 'cpp', 'minimal', 'solution');
  ok(path.includes('cpp/minimal/solution.tpl'));
});

test('resolveTemplatePath - resolves existing C++ documented template', async () => {
  const path = await resolveTemplatePath(TEMPLATES_DIR, 'cpp', 'documented', 'readme');
  ok(path.includes('cpp/documented/readme.tpl'));
});

test('renderTemplate - renders C++ minimal solution template', async () => {
  const context: TemplateContext = {
    problem: testProblem,
    config: {
      language: 'cpp',
      style: 'minimal',
      includeImports: true,
      includeTypes: true,
      includeExample: false,
    },
    templatesDir: TEMPLATES_DIR,
    now,
  };

  const rendered = await renderTemplate(context, 'solution');

  // Verify placeholder replacement
  ok(rendered.includes('Two Sum'));
  ok(rendered.includes('twoSum'));
  deepStrictEqual(rendered.includes('{{PROBLEM_TITLE}}'), false);
  deepStrictEqual(rendered.includes('{{FUNCTION_NAME}}'), false);
});

for (const { name, override, method } of [
  {
    name: 'the method that the signature declares',
    override: { signatures: { cpp: 'vector<int> findPair(vector<int>& nums, int target)' } },
    method: 'findPair',
  },
  { name: 'the placeholder method without a signature', override: {}, method: 'twoSum' },
]) {
  test(`renderTemplate - C++ solution runs ${name}`, async () => {
    const rendered = await renderTemplate(
      {
        problem: { ...testProblem, ...override },
        config: {
          language: 'cpp',
          style: 'minimal',
          includeImports: true,
          includeTypes: true,
          includeExample: false,
        },
        templatesDir: TEMPLATES_DIR,
        now,
      },
      'solution',
    );

    ok(rendered.includes(` ${method}(`), rendered);
    ok(rendered.includes(`run(&Solution::${method},`), rendered);
  });
}

test('renderTemplate - renders C++ minimal readme template', async () => {
  const context: TemplateContext = {
    problem: testProblem,
    config: {
      language: 'cpp',
      style: 'minimal',
      includeImports: true,
      includeTypes: true,
      includeExample: false,
    },
    templatesDir: TEMPLATES_DIR,
    now,
  };

  const rendered = await renderTemplate(context, 'readme');

  // Verify placeholder replacement
  ok(rendered.includes('# Two Sum'));
  ok(rendered.includes('Given an array of integers'));
  ok(rendered.includes('Example 1:'));
  ok(rendered.includes('nums = [2,7,11,15]'));
  ok(rendered.includes('- 2 <= nums.length <= 10^4'));
  deepStrictEqual(rendered.includes('{{PROBLEM_TITLE}}'), false);
  deepStrictEqual(rendered.includes('{{EXAMPLES}}'), false);
});

test('renderTemplate - renders C++ comprehensive solution template', async () => {
  const context: TemplateContext = {
    problem: testProblem,
    config: {
      language: 'cpp',
      style: 'comprehensive',
      includeImports: true,
      includeTypes: true,
      includeExample: false,
    },
    templatesDir: TEMPLATES_DIR,
    now,
  };

  const rendered = await renderTemplate(context, 'solution');

  // Verify placeholder replacement and language-specific formatting
  ok(rendered.includes('Two Sum'));
  ok(rendered.includes('easy')); // difficulty in lowercase
  deepStrictEqual(rendered.includes('{{PROBLEM_TITLE}}'), false);
  deepStrictEqual(rendered.includes('{{PROBLEM_DIFFICULTY}}'), false);
});

test('renderAllTemplates - renders all C++ minimal templates', async () => {
  const context: TemplateContext = {
    problem: testProblem,
    config: {
      language: 'cpp',
      style: 'minimal',
      includeImports: true,
      includeTypes: true,
      includeExample: false,
    },
    templatesDir: TEMPLATES_DIR,
    now,
  };

  const { solution, readme } = await renderAllTemplates(context);

  // Verify both templates were rendered
  ok(solution.includes('twoSum'));
  ok(readme.includes('# Two Sum'));

  // Verify no unresolved placeholders in any template
  deepStrictEqual(solution.includes('{{'), false);
  deepStrictEqual(readme.includes('{{'), false);
});

test('renderTemplate - handles problem without optional fields', async () => {
  const minimalProblem: Problem = {
    id: 'min-001',
    slug: 'minimal-test',
    title: 'Minimal Test',
    difficulty: 'medium',
    description: 'A minimal problem',
    examples: [],
    constraints: [],
    hints: [],
    tags: [],
  };

  const context: TemplateContext = {
    problem: minimalProblem,
    config: {
      language: 'cpp',
      style: 'minimal',
      includeImports: true,
      includeTypes: true,
      includeExample: false,
    },
    templatesDir: TEMPLATES_DIR,
    now,
  };

  const rendered = await renderTemplate(context, 'readme');

  // Should handle missing data gracefully
  ok(rendered.includes('# Minimal Test'));
  ok(rendered.includes('A minimal problem'));
  ok(rendered.includes('No examples provided'));
  ok(rendered.includes('No constraints specified'));
});

test('renderTemplate - uses custom placeholders when provided', async () => {
  const context: TemplateContext = {
    problem: testProblem,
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

test('renderAllTemplates - works for all supported languages (minimal style)', async () => {
  for (const language of SUPPORTED_LANGUAGES) {
    const context: TemplateContext = {
      problem: testProblem,
      config: {
        language,
        style: 'minimal',
        includeImports: true,
        includeTypes: true,
        includeExample: false,
      },
      templatesDir: TEMPLATES_DIR,
      now,
    };

    const { solution, readme } = await renderAllTemplates(context);

    // Verify required templates rendered without errors
    deepStrictEqual(typeof solution, 'string');
    deepStrictEqual(typeof readme, 'string');

    // Verify no unresolved placeholders in solution and readme
    deepStrictEqual(
      solution.includes('{{PROBLEM_'),
      false,
      `${language} solution has unresolved placeholders`,
    );
    deepStrictEqual(
      readme.includes('{{PROBLEM_'),
      false,
      `${language} readme has unresolved placeholders`,
    );
  }
});
