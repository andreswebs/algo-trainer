/**
 * Detects problem folders created in a language that is not supported.
 *
 * @module core/workspace/folder-language
 */

import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import {
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../../types/global.ts';
import { createErrorContext, WorkspaceError } from '../../utils/errors.ts';
import { pathExists } from '../../utils/fs.ts';
import { getSolutionFileName } from './files.ts';
import { WORKSPACE_RULES } from './types.ts';

/**
 * Language recorded in a folder's metadata. `unknown` means that the metadata is missing,
 * unreadable or names no language.
 */
export type FolderLanguage =
  | { status: 'supported'; language: SupportedLanguage }
  | { status: 'unsupported'; value: string }
  | { status: 'unknown' };

export async function readFolderLanguage(problemDir: string): Promise<FolderLanguage> {
  let value: unknown;
  try {
    value = JSON.parse(
      await readFile(join(problemDir, WORKSPACE_RULES.files.metadata), 'utf8'),
    )?.language;
  } catch {
    return { status: 'unknown' };
  }
  if (isSupportedLanguage(value)) return { status: 'supported', language: value };
  if (typeof value === 'string') return { status: 'unsupported', value };
  return { status: 'unknown' };
}

/**
 * Build the error for a folder in an unsupported language.
 *
 * Suggests the solution in a supported language when the folder has one, because
 * `challenge --force` would overwrite it.
 */
export async function unsupportedFolderError(
  problemDir: string,
  value: string,
): Promise<WorkspaceError> {
  const slug = basename(problemDir);
  let advice = `To start again, replacing README.md but keeping your old solution file, run: algo-trainer challenge ${slug} --force`;
  for (const language of SUPPORTED_LANGUAGES) {
    const solutionFile = getSolutionFileName(language);
    if (await pathExists(join(problemDir, solutionFile))) {
      advice = `To use its ${solutionFile}, run: algo-trainer run ${slug} --language ${language}`;
      break;
    }
  }
  return new WorkspaceError(
    `Problem '${slug}' was created in ${value}, which is not supported. Supported languages: ${SUPPORTED_LANGUAGES.join(', ')}. ${advice}`,
    createErrorContext('unsupportedFolderError', { problemDir, language: value }),
  );
}
