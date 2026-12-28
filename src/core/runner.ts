/**
 * Runs solutions for `at run` and compares their output.
 *
 * @module core/runner
 */

import {
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../types/global.ts';
import { createErrorContext, WorkspaceError } from '../utils/errors.ts';
import { LANGUAGES } from './languages/mod.ts';
import type { RunOptions, RunResult } from './languages/types.ts';

/**
 * Run a scaffolded solution for the given language.
 *
 * Throws {@link WorkspaceError} when the language is not supported.
 */
export async function runSolution(
  language: SupportedLanguage,
  options: RunOptions,
): Promise<RunResult> {
  if (!isSupportedLanguage(language)) {
    throw new WorkspaceError(
      `Unsupported language: ${language}. Must be one of: ${SUPPORTED_LANGUAGES.join(', ')}`,
      createErrorContext('runSolution', { language }),
    );
  }
  return await LANGUAGES[language].run(options);
}

/**
 * Compute a unified-style diff between expected and actual output strings.
 * Not a real diff — just returns numbered side-by-side lines until the first
 * mismatch and a summary. Sufficient for `at run` user feedback; we are not
 * trying to compete with `git diff`.
 */
export function diffStrings(expected: string, actual: string): string {
  if (expected === actual) return '';

  const expLines = expected.split('\n');
  const actLines = actual.split('\n');
  const maxLen = Math.max(expLines.length, actLines.length);
  const out: string[] = [];
  for (let i = 0; i < maxLen; i++) {
    const e = expLines[i] ?? '';
    const a = actLines[i] ?? '';
    if (e === a) {
      out.push(`  ${i + 1}: ${e}`);
    } else {
      out.push(`- ${i + 1}: ${e}`, `+ ${i + 1}: ${a}`);
    }
  }
  return out.join('\n');
}
