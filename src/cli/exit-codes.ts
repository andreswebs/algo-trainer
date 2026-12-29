/**
 * Standardized exit codes for the CLI
 *
 * Following POSIX conventions and best practices for CLI applications.
 * Exit codes provide meaningful information about why a command failed.
 *
 * @module cli/exit-codes
 */

/**
 * Standard exit codes for CLI commands
 *
 * Usage:
 * ```typescript
 * import { ExitCode } from './exit-codes.ts';
 *
 * return { success: false, exitCode: ExitCode.WORKSPACE_ERROR };
 * ```
 */
export const ExitCode = {
  /** Command completed successfully */
  SUCCESS: 0,

  /** General or unexpected error */
  GENERAL_ERROR: 1,

  /** Invalid arguments or incorrect command usage */
  USAGE_ERROR: 2,

  /** Configuration file issues or invalid settings */
  CONFIG_ERROR: 3,

  /** Workspace not initialized or invalid workspace structure */
  WORKSPACE_ERROR: 4,

  /** Problem not found or invalid problem identifier */
  PROBLEM_ERROR: 5,

  /** File permission errors or access denied */
  PERMISSION_ERROR: 7,
} as const;

/**
 * Type for exit code values
 */
export type ExitCodeValue = (typeof ExitCode)[keyof typeof ExitCode];

/**
 * Map error types to exit codes
 *
 * This helps automatically determine the appropriate exit code
 * based on the error type thrown.
 *
 * @param error - The error object to map
 * @returns The appropriate exit code for this error type
 *
 * @example
 * ```typescript
 * try {
 *   // some operation
 * } catch (error) {
 *   const exitCode = getExitCodeForError(error);
 *   return { success: false, exitCode, error: error.message };
 * }
 * ```
 */
export function getExitCodeForError(error: unknown): ExitCodeValue {
  if (typeof error === 'object' && error !== null && 'name' in error) {
    const errorName = String((error as { name: string }).name);

    switch (errorName) {
      case 'ConfigError':
        return ExitCode.CONFIG_ERROR;
      case 'WorkspaceError':
        return ExitCode.WORKSPACE_ERROR;
      case 'ProblemError':
        return ExitCode.PROBLEM_ERROR;
      case 'ValidationError':
        return ExitCode.USAGE_ERROR;
      case 'CommandError':
        return ExitCode.USAGE_ERROR;
      case 'FileSystemError': {
        // Check if it's a permission error
        if (error instanceof Error) {
          const message = error.message.toLowerCase();
          if (
            message.includes('permission') ||
            message.includes('access denied') ||
            message.includes('eacces')
          ) {
            return ExitCode.PERMISSION_ERROR;
          }
        }
        return ExitCode.GENERAL_ERROR;
      }
      default:
        return ExitCode.GENERAL_ERROR;
    }
  }

  return ExitCode.GENERAL_ERROR;
}
