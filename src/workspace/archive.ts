/**
 * Archive operation for problems (PMS-016)
 *
 * Provides functionality to move problems from the active problems directory
 * to the completed/archived directory. Implements collision handling with
 * timestamp suffixes.
 *
 * ## Features
 *
 * - Archive active problems to completed directory (move operation)
 * - Collision handling with automatic timestamp suffix
 * - Metadata preservation during moves
 * - Validation and error handling
 *
 * ## Semantics
 *
 * - **Move operation**: Files are moved, not copied (original is removed)
 * - **Collision handling**: Timestamp suffix added if destination exists
 * - **Idempotent**: Safe to call multiple times
 *
 * @module workspace/archive
 *
 * @example
 * ```ts
 * import { archiveProblem } from './workspace/archive.ts';
 *
 * // Archive an active problem
 * const result = await archiveProblem({
 *   workspaceRoot: '/home/user/workspace',
 *   slug: 'two-sum',
 *   language: 'cpp',
 *   now,
 * });
 *
 * console.log(result.archivedTo); // /home/user/workspace/completed/two-sum
 * ```
 */

import { rename, rm } from 'node:fs/promises';
import { createErrorContext, WorkspaceError } from '../error.ts';
import type { SupportedLanguage } from '../types/global.ts';
import type { Clock } from '../utils/clock.ts';
import { pathExists } from '../utils/fs.ts';
import { getArchivedProblemPaths, getProblemPaths } from './files.ts';
import type { WorkspacePathConfig } from './types.ts';

/**
 * Options for archiving a problem
 */
// fallow-ignore-next-line unused-type -- test/workspace/archive.test.ts
export interface ArchiveProblemOptions {
  /** Workspace root directory */
  workspaceRoot: string;
  /** Problem slug */
  slug: string;
  /** Programming language */
  language: SupportedLanguage;
  /**
   * Collision handling strategy
   * - 'timestamp': Add timestamp suffix if destination exists (default)
   * - 'overwrite': Overwrite existing archived problem
   * - 'error': Throw error if destination exists
   */
  onCollision?: 'timestamp' | 'overwrite' | 'error';
  /** Gives the time for a timestamp suffix */
  now: Clock;
}

/**
 * Result of archiving a problem
 */
interface ArchiveResult {
  /** Whether the operation was successful */
  success: boolean;
  /** Original problem directory path */
  from: string;
  /** Destination (archived) directory path */
  archivedTo: string;
  /** Whether a collision was handled (timestamp added) */
  collisionHandled: boolean;
  /** Error message if operation failed */
  error?: string;
}

/**
 * Generate a timestamp suffix for collision handling
 *
 * Format: YYYYMMDD-HHMMSS
 *
 * @returns Timestamp string suitable for use as a directory suffix
 *
 * @example
 * ```ts
 * generateTimestampSuffix(new Date(2026, 0, 14, 14, 30, 45)); // '20260114-143045'
 * ```
 */
function generateTimestampSuffix(time: Date): string {
  const year = time.getFullYear();
  const month = String(time.getMonth() + 1).padStart(2, '0');
  const day = String(time.getDate()).padStart(2, '0');
  const hours = String(time.getHours()).padStart(2, '0');
  const minutes = String(time.getMinutes()).padStart(2, '0');
  const seconds = String(time.getSeconds()).padStart(2, '0');

  return `${year}${month}${day}-${hours}${minutes}${seconds}`;
}

/**
 * Move a directory and all its contents
 *
 * This is a wrapper around rename that provides better error handling.
 *
 * @param from - Source directory path
 * @param to - Destination directory path
 * @throws {WorkspaceError} If move operation fails
 *
 * @internal
 */
async function moveDirectory(from: string, to: string): Promise<void> {
  try {
    await rename(from, to);
  } catch (error) {
    throw new WorkspaceError(
      `Failed to move directory: ${error instanceof Error ? error.message : String(error)}`,
      createErrorContext('moveDirectory', {
        from,
        to,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  }
}

/**
 * Archive an active problem to the completed directory
 *
 * Moves a problem folder from the active problems directory to the completed
 * directory. If a problem with the same slug already exists in the completed
 * directory, the collision is handled according to the `onCollision` strategy.
 *
 * The default strategy is to add a timestamp suffix to avoid data loss.
 *
 * @param options - Archive options
 * @returns Result containing the destination path and collision information
 * @throws {WorkspaceError} If the problem doesn't exist or move fails
 *
 * @example
 * ```ts
 * // Archive with default collision handling (timestamp)
 * const result = await archiveProblem({
 *   workspaceRoot: '/workspace',
 *   slug: 'two-sum',
 *   language: 'cpp',
 *   now,
 * });
 *
 * // Archive with overwrite
 * const result = await archiveProblem({
 *   workspaceRoot: '/workspace',
 *   slug: 'two-sum',
 *   language: 'cpp',
 *   now,
 *   onCollision: 'overwrite',
 * });
 * ```
 */
export async function archiveProblem(options: ArchiveProblemOptions): Promise<ArchiveResult> {
  const { workspaceRoot, slug, language, now, onCollision = 'timestamp' } = options;

  try {
    // Get source and destination paths
    const config: WorkspacePathConfig = {
      rootDir: workspaceRoot,
      language,
    };

    const sourcePaths = getProblemPaths(config, slug);
    const destinationPaths = getArchivedProblemPaths(config, slug);

    // Check if source exists
    const sourceExists = await pathExists(sourcePaths.dir);
    if (!sourceExists) {
      throw new WorkspaceError(
        `Problem not found in active directory: ${slug}`,
        createErrorContext('archiveProblem', {
          slug,
          sourcePath: sourcePaths.dir,
        }),
      );
    }

    // Check if destination exists
    const destinationExists = await pathExists(destinationPaths.dir);
    let finalDestination = destinationPaths.dir;
    let collisionHandled = false;

    if (destinationExists) {
      if (onCollision === 'error') {
        throw new WorkspaceError(
          `Archived problem already exists: ${slug}`,
          createErrorContext('archiveProblem', {
            slug,
            destinationPath: destinationPaths.dir,
          }),
        );
      } else if (onCollision === 'overwrite') {
        // Remove existing archived problem
        await rm(destinationPaths.dir, { recursive: true });
      } else {
        // onCollision === 'timestamp'
        // Add timestamp suffix to avoid collision
        // Keep trying with new timestamps until we find one that doesn't exist
        let attempts = 0;
        const maxAttempts = 100;
        while (attempts < maxAttempts) {
          const timestamp = generateTimestampSuffix(now());
          const slugWithTimestamp = `${slug}-${timestamp}`;
          const destinationWithTimestamp = getArchivedProblemPaths(config, slugWithTimestamp);
          const timestampedExists = await pathExists(destinationWithTimestamp.dir);

          if (!timestampedExists) {
            finalDestination = destinationWithTimestamp.dir;
            collisionHandled = true;
            break;
          }

          // Wait 1ms before trying again to ensure different timestamp
          await new Promise((resolve) => setTimeout(resolve, 1));
          attempts++;
        }

        if (attempts >= maxAttempts) {
          throw new WorkspaceError(
            `Could not find unique timestamp suffix after ${maxAttempts} attempts`,
            createErrorContext('archiveProblem', {
              slug,
              destinationPath: destinationPaths.dir,
            }),
          );
        }
      }
    }

    // Move the directory
    await moveDirectory(sourcePaths.dir, finalDestination);

    return {
      success: true,
      from: sourcePaths.dir,
      archivedTo: finalDestination,
      collisionHandled,
    };
  } catch (error) {
    // If it's already a WorkspaceError, let it propagate
    if (error instanceof WorkspaceError) {
      throw error;
    }

    // Otherwise, wrap in WorkspaceError
    throw new WorkspaceError(
      `Failed to archive problem: ${error instanceof Error ? error.message : String(error)}`,
      createErrorContext('archiveProblem', {
        slug,
        language,
        workspaceRoot,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  }
}
