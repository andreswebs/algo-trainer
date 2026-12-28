/**
 * What the application needs to know about a practice language.
 *
 * @module core/languages/types
 */

/**
 * Template file kind
 */
export type TemplateKind = 'solution' | 'readme';

/**
 * Extra (non-style) template files that some languages emit alongside the
 * standard solution and readme.
 *
 * Files of this kind are rendered from `<lang>/_shared/<file>.tpl`.
 *
 * - `cmakelists` → `CMakeLists.txt`
 * - `input`      → `input.txt`
 * - `expected`   → `expected.txt` (golden output for `at run`)
 */
export type ExtraTemplateKind = 'cmakelists' | 'input' | 'expected';

/**
 * Files copied verbatim from `<lang>/_shared/` (no placeholder substitution).
 *
 * - `harness` → `leetcode.hpp` for cpp
 */
export type SharedAssetKind = 'harness';

/**
 * Files a language adds to the solution and readme when scaffolding a problem.
 */
export interface LanguageScaffolding {
  /** Extra placeholder-rendered files from `_shared/` */
  extras: ExtraTemplateKind[];
  /** Files copied verbatim from `_shared/` */
  sharedAssets: SharedAssetKind[];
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
  /** Files added to the solution and readme */
  scaffolding: LanguageScaffolding;
  /** Builds and runs a scaffolded solution */
  run: (options: RunOptions) => Promise<RunResult>;
}
