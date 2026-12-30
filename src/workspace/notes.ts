/**
 * The notes of the user about a problem
 *
 * @module workspace/notes
 */

import { appendFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createErrorContext, WorkspaceError } from '../error.ts';
import type { Clock } from '../utils/clock.ts';
import { pathExists } from '../utils/fs.ts';
import { WORKSPACE_RULES } from './types.ts';

/**
 * Add a note at the end of the notes file of a problem, under a heading with the date
 *
 * @throws {WorkspaceError} If the file cannot be read or written
 */
export async function appendNotes(problemDir: string, notes: string, now: Clock): Promise<void> {
  const path = join(problemDir, WORKSPACE_RULES.files.notes);
  try {
    const existing = (await pathExists(path)) ? await readFile(path, 'utf8') : '';
    const separator = existing === '' ? '' : existing.endsWith('\n') ? '\n' : '\n\n';
    const date = now().toISOString().split('T')[0];
    await appendFile(path, `${separator}## ${date}\n\n${notes}\n`);
  } catch (error) {
    throw new WorkspaceError(
      `Failed to save the notes in ${path}`,
      createErrorContext('appendNotes', { path, error: String(error) }),
    );
  }
}
