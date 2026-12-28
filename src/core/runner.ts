/**
 * Runs solutions for `at run` and compares their output.
 *
 * @module core/runner
 */

import {
  isSupportedLanguage,
  type OutputOrder,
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

function parseResults(output: string): unknown[] | null {
  try {
    return output.split(/^---$/m).map((result) => JSON.parse(result));
  } catch {
    return null;
  }
}

function sortResult(result: unknown, order: OutputOrder): unknown {
  if (!Array.isArray(result) || order === 'exact') return result;
  const items = order === 'any-nested' ? result.map((item) => sortResult(item, order)) : result;
  return items.map((item) => JSON.stringify(item)).sort();
}

/**
 * Compare the output of a solution with the expected output.
 *
 * Results are separated by `---` lines. Output that is not JSON has to match exactly.
 */
export function outputMatches(expected: string, actual: string, order: OutputOrder): boolean {
  if (expected === actual) return true;
  if (order === 'exact') return false;

  const expectedResults = parseResults(expected);
  const actualResults = parseResults(actual);
  if (!expectedResults || !actualResults) return false;
  const sorted = (results: unknown[]): string =>
    JSON.stringify(results.map((result) => sortResult(result, order)));
  return sorted(expectedResults) === sorted(actualResults);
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
