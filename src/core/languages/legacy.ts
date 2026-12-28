/**
 * Practice languages that can be scaffolded but not run.
 *
 * @module core/languages/legacy
 */

import type { LanguageDefinition, LanguageScaffolding } from './types.ts';

const scaffolding: LanguageScaffolding = {
  templates: ['solution', 'test', 'readme'],
  extras: [],
  sharedAssets: [],
};

export const typescript: LanguageDefinition = {
  extension: '.ts',
  solutionFile: 'solution.ts',
  testFile: 'solution_test.ts',
  scaffolding,
  lineComment: '//',
  stringQuote: 'single',
};

export const javascript: LanguageDefinition = {
  extension: '.js',
  solutionFile: 'solution.js',
  testFile: 'solution_test.js',
  scaffolding,
  lineComment: '//',
  stringQuote: 'single',
};

export const python: LanguageDefinition = {
  extension: '.py',
  solutionFile: 'solution.py',
  testFile: 'test_solution.py',
  scaffolding,
  lineComment: '#',
  stringQuote: 'double',
};

export const java: LanguageDefinition = {
  extension: '.java',
  solutionFile: 'Solution.java',
  testFile: 'SolutionTest.java',
  scaffolding,
  lineComment: '//',
  stringQuote: 'double',
};

export const rust: LanguageDefinition = {
  extension: '.rs',
  solutionFile: 'solution.rs',
  testFile: 'tests.rs',
  scaffolding,
  lineComment: '//',
  stringQuote: 'double',
};

export const go: LanguageDefinition = {
  extension: '.go',
  solutionFile: 'solution.go',
  testFile: 'solution_test.go',
  scaffolding,
  lineComment: '//',
  stringQuote: 'double',
};
