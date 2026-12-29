/**
 * Tests for workspace path resolution utilities
 *
 * @module test/workspace/files
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { ValidationError } from '../../src/error.ts';
import type { SupportedLanguage } from '../../src/types/global.ts';
import {
  getArchivedProblemPaths,
  getProblemPaths,
  getSolutionFileName,
  getWorkspacePaths,
} from '../../src/workspace/files.ts';
import { WORKSPACE_RULES, type WorkspacePathConfig } from '../../src/workspace/types.ts';
import { assertThrowsWith } from '../helpers/assert.ts';

// =============================================================================
// getWorkspacePaths tests
// =============================================================================

test('getWorkspacePaths - returns correct structure for absolute path', () => {
  const rootDir = '/home/user/workspace';
  const paths = getWorkspacePaths(rootDir);

  ok(paths != null);
  deepStrictEqual(paths.root, rootDir);
  deepStrictEqual(paths.problems, join(rootDir, 'problems'));
  deepStrictEqual(paths.completed, join(rootDir, 'completed'));
  deepStrictEqual(paths.templates, join(rootDir, 'templates'));
  deepStrictEqual(paths.config, join(rootDir, 'config'));
});

test('getWorkspacePaths - converts relative to absolute path', () => {
  const relativePath = './test-workspace';
  const paths = getWorkspacePaths(relativePath);

  ok(paths != null);
  deepStrictEqual(paths.root, resolve(relativePath));
  deepStrictEqual(paths.problems.startsWith(paths.root), true);
});

test('getWorkspacePaths - throws ValidationError for empty string', () => {
  assertThrowsWith(() => getWorkspacePaths(''), ValidationError, 'Root directory cannot be empty');
});

test('getWorkspacePaths - throws ValidationError for whitespace-only string', () => {
  assertThrowsWith(
    () => getWorkspacePaths('   '),
    ValidationError,
    'Root directory cannot be empty',
  );
});

test('getWorkspacePaths - throws ValidationError for non-string input', () => {
  assertThrowsWith(
    () => getWorkspacePaths(123 as unknown as string),
    ValidationError,
    'Root directory must be a string',
  );
});

test('getWorkspacePaths - throws ValidationError for null bytes', () => {
  assertThrowsWith(
    () => getWorkspacePaths('/home/user\0/workspace'),
    ValidationError,
    'null bytes',
  );
});

test('getWorkspacePaths - throws ValidationError for path traversal', () => {
  assertThrowsWith(
    () => getWorkspacePaths('/home/user/../../../etc'),
    ValidationError,
    'path traversal',
  );
});

// =============================================================================
// getSolutionFileName tests
// =============================================================================

test('getSolutionFileName - returns correct names for each language', () => {
  const testCases: Array<[string, string]> = [['cpp', 'solution.cpp']];

  for (const [language, expectedName] of testCases) {
    // Type assertion is intentional to test runtime behavior with valid strings
    const fileName = getSolutionFileName(language as SupportedLanguage);
    deepStrictEqual(
      fileName,
      expectedName,
      `Language ${language} should have solution file ${expectedName}`,
    );
  }
});

test('getSolutionFileName - throws ValidationError for unsupported language', () => {
  assertThrowsWith(
    () => getSolutionFileName('ruby' as SupportedLanguage),
    ValidationError,
    'Unsupported language',
  );
});

// =============================================================================
// getProblemPaths tests
// =============================================================================

test('getProblemPaths - returns correct structure', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/home/user/workspace',
    language: 'cpp',
  };
  const slug = 'two-sum';

  const paths = getProblemPaths(config, slug);

  ok(paths != null);
  deepStrictEqual(paths.dir, '/home/user/workspace/problems/two-sum');
  deepStrictEqual(paths.solutionFile, '/home/user/workspace/problems/two-sum/solution.cpp');
  deepStrictEqual(paths.readmeFile, '/home/user/workspace/problems/two-sum/README.md');
  deepStrictEqual(paths.metadataFile, '/home/user/workspace/problems/two-sum/.problem.json');
});

test('getProblemPaths - works with a different workspace and slug', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };
  const slug = 'add-two-numbers';

  const paths = getProblemPaths(config, slug);

  deepStrictEqual(paths.solutionFile, '/workspace/problems/add-two-numbers/solution.cpp');
});

test('getProblemPaths - throws ValidationError for invalid config', () => {
  assertThrowsWith(
    () => getProblemPaths(null as unknown as WorkspacePathConfig, 'two-sum'),
    ValidationError,
    'Config must be a valid WorkspacePathConfig object',
  );
});

test('getProblemPaths - throws ValidationError for empty slug', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };

  assertThrowsWith(
    () => getProblemPaths(config, ''),
    ValidationError,
    'Problem slug cannot be empty',
  );
});

test('getProblemPaths - throws ValidationError for slug with path separators', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };

  assertThrowsWith(
    () => getProblemPaths(config, 'two/sum'),
    ValidationError,
    'invalid path characters',
  );

  assertThrowsWith(
    () => getProblemPaths(config, 'two\\sum'),
    ValidationError,
    'invalid path characters',
  );
});

test('getProblemPaths - throws ValidationError for slug with path traversal', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };

  assertThrowsWith(
    () => getProblemPaths(config, '../etc'),
    ValidationError,
    'invalid path characters',
  );
});

test('getProblemPaths - throws ValidationError for invalid slug format', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };

  // Upper case not allowed
  assertThrowsWith(() => getProblemPaths(config, 'Two-Sum'), ValidationError, 'kebab-case');

  // Underscore not allowed
  assertThrowsWith(() => getProblemPaths(config, 'two_sum'), ValidationError, 'kebab-case');
});

test('getProblemPaths - throws ValidationError for slug with null bytes', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };

  assertThrowsWith(() => getProblemPaths(config, 'two\0sum'), ValidationError, 'null bytes');
});

test('getProblemPaths - throws ValidationError for slug over 100 characters', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };
  const longSlug = 'a'.repeat(101);

  assertThrowsWith(
    () => getProblemPaths(config, longSlug),
    ValidationError,
    'must not exceed 100 characters',
  );
});

// =============================================================================
// getArchivedProblemPaths tests
// =============================================================================

test('getArchivedProblemPaths - returns correct structure', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/home/user/workspace',
    language: 'cpp',
  };
  const slug = 'two-sum';

  const paths = getArchivedProblemPaths(config, slug);

  ok(paths != null);
  deepStrictEqual(paths.dir, '/home/user/workspace/completed/two-sum');
  deepStrictEqual(paths.solutionFile, '/home/user/workspace/completed/two-sum/solution.cpp');
  deepStrictEqual(paths.readmeFile, '/home/user/workspace/completed/two-sum/README.md');
  deepStrictEqual(paths.metadataFile, '/home/user/workspace/completed/two-sum/.problem.json');
});

test('getArchivedProblemPaths - validates slug like getProblemPaths', () => {
  const config: WorkspacePathConfig = {
    rootDir: '/workspace',
    language: 'cpp',
  };

  assertThrowsWith(
    () => getArchivedProblemPaths(config, '../etc'),
    ValidationError,
    'invalid path characters',
  );
});

// =============================================================================
// WORKSPACE_RULES constants tests
// =============================================================================

test('WORKSPACE_RULES - has correct directory names', () => {
  deepStrictEqual(WORKSPACE_RULES.dirs.problems, 'problems');
  deepStrictEqual(WORKSPACE_RULES.dirs.completed, 'completed');
  deepStrictEqual(WORKSPACE_RULES.dirs.templates, 'templates');
  deepStrictEqual(WORKSPACE_RULES.dirs.config, 'config');
});

test('WORKSPACE_RULES - has correct file names', () => {
  deepStrictEqual(WORKSPACE_RULES.files.readme, 'README.md');
  deepStrictEqual(WORKSPACE_RULES.files.metadata, '.problem.json');
});

// =============================================================================
// Cache behavior tests
// =============================================================================
