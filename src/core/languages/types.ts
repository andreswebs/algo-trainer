/**
 * What the application needs to know about a practice language.
 *
 * @module core/languages/types
 */

import type { HarnessKind } from '../../types/global.ts';

/**
 * Template file kind
 */
export type TemplateKind = 'solution' | 'readme';

/**
 * A file in the language's `_shared/` template directory and its name in the problem directory.
 */
export interface ScaffoldFile {
  source: string;
  output: string;
}

/**
 * Result of running a scaffolded solution.
 */
export interface RunResult {
  /** Whether the build step succeeded (or was skipped). */
  buildSucceeded: boolean;
  /** Combined stderr+stdout from cmake configure + build, when build ran. */
  buildOutput: string;
  /** True when {@link RunOptions.rebuild} was false. */
  buildSkipped: boolean;
  /** Exit code from the binary itself (non-zero indicates a runtime failure). */
  exitCode: number;
  /** Captured stdout from the binary. */
  stdout: string;
  /** Captured stderr from the binary. */
  stderr: string;
  /** Wall-clock duration of the run step (ms). Excludes build. */
  durationMs: number;
  /** Resolved path to the binary that was executed. */
  binaryPath: string;
}

/**
 * Options for running a solution.
 */
export interface RunOptions {
  /** Absolute path to the problem directory. */
  problemDir: string;
  /** Absolute path to the input file fed to the binary. */
  inputFile: string;
  /** When false, skip the cmake configure + build step entirely. */
  rebuild: boolean;
}

/**
 * Everything needed to scaffold and run a problem in one language.
 */
export interface LanguageDefinition {
  /** File extension, including the dot */
  extension: string;
  /** Solution file name, including the extension */
  solutionFile: string;
  /** Files rendered with placeholder substitution, next to the solution and readme */
  extraFiles: readonly ScaffoldFile[];
  /** Files copied unchanged */
  sharedFiles: readonly ScaffoldFile[];
  /**
   * Values for the placeholders that only this language's solution templates use.
   *
   * @param signature - One method, or the constructor and methods of a class
   */
  solutionPlaceholders: (
    signature: string | string[],
    harness: HarnessKind | undefined,
  ) => Record<string, string>;
  /** Builds and runs a scaffolded solution */
  run: (options: RunOptions) => Promise<RunResult>;
}
