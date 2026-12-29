/**
 * Tests for workspace path resolution utilities
 *
 * @module test/workspace/files
 */

import { test } from 'bun:test';
import { ValidationError } from '../../src/error.ts';
import type { SupportedLanguage } from '../../src/types/global.ts';
import {
  getArchivedProblemPaths,
  getProblemPaths,
  getSolutionFileName,
  getWorkspacePaths,
} from '../../src/workspace/files.ts';
import type { WorkspacePathConfig } from '../../src/workspace/types.ts';
import { assertThrowsWith } from '../helpers/assert.ts';

// =============================================================================
// getWorkspacePaths tests
// =============================================================================

// The commands replace an empty root and pass only slugs of known problems.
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

// =============================================================================
// getSolutionFileName tests
// =============================================================================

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
