/**
 * C++ practice language.
 *
 * Problems use the leetcode-driver-style harness: a per-problem CMake project
 * with `input.txt`, `expected.txt` and a vendored `leetcode.hpp`.
 *
 * @module core/languages/cpp
 */

import { basename, join } from 'node:path';
import type { HarnessKind } from '../../types/global.ts';
import { createErrorContext, TemplateError, WorkspaceError } from '../../utils/errors.ts';
import { pathExists } from '../../utils/fs.ts';
import { execCapture, execCaptureSeparate } from '../../utils/process.ts';
import type { LanguageDefinition, RunOptions, RunResult } from './types.ts';

/**
 * Run a C++ solution scaffolded with the leetcode-driver harness.
 *
 * Steps (in order):
 *   1. Sanity-check `CMakeLists.txt`, `solution.cpp`, and the input file exist.
 *   2. (unless rebuild=false) `cmake -S . -B build` then `cmake --build build`.
 *   3. Locate the produced binary at `bin/<dir-name>` (CMake target == slug).
 *   4. Execute the binary with the input file as argv[1].
 */
async function runCpp(options: RunOptions): Promise<RunResult> {
  const { problemDir, inputFile, rebuild } = options;

  const cmakeListsPath = join(problemDir, 'CMakeLists.txt');
  const solutionPath = join(problemDir, 'solution.cpp');
  const buildDir = join(problemDir, 'build');

  if (!(await pathExists(cmakeListsPath))) {
    throw new WorkspaceError(
      `Missing CMakeLists.txt in ${problemDir}`,
      createErrorContext('runCpp', { problemDir }),
    );
  }
  if (!(await pathExists(solutionPath))) {
    throw new WorkspaceError(
      `Missing solution.cpp in ${problemDir}`,
      createErrorContext('runCpp', { problemDir }),
    );
  }
  if (!(await pathExists(inputFile))) {
    throw new WorkspaceError(
      `Input file not found: ${inputFile}`,
      createErrorContext('runCpp', { inputFile }),
    );
  }

  // The CMake target name (and therefore the produced binary basename) matches
  // the directory name, which is the problem slug.
  const slug = basename(problemDir);
  const binaryPath = join(problemDir, 'bin', slug);

  let buildOutput = '';

  if (rebuild) {
    const configure = await execCapture('cmake', ['-S', problemDir, '-B', buildDir], problemDir);
    buildOutput += configure.combined;
    if (configure.code !== 0) {
      return {
        buildSucceeded: false,
        buildOutput,
        buildSkipped: false,
        exitCode: configure.code,
        stdout: '',
        stderr: '',
        durationMs: 0,
        binaryPath,
      };
    }

    const build = await execCapture('cmake', ['--build', buildDir], problemDir);
    buildOutput += build.combined;
    if (build.code !== 0) {
      return {
        buildSucceeded: false,
        buildOutput,
        buildSkipped: false,
        exitCode: build.code,
        stdout: '',
        stderr: '',
        durationMs: 0,
        binaryPath,
      };
    }
  } else if (!(await pathExists(binaryPath))) {
    throw new WorkspaceError(
      `Binary not found at ${binaryPath} (did you skip --rebuild without an existing build?)`,
      createErrorContext('runCpp', { binaryPath }),
    );
  }

  if (!(await pathExists(binaryPath))) {
    return {
      buildSucceeded: false,
      buildOutput,
      buildSkipped: !rebuild,
      exitCode: -1,
      stdout: '',
      stderr: `cmake completed but no binary at ${binaryPath}`,
      durationMs: 0,
      binaryPath,
    };
  }

  const start = performance.now();
  const run = await execCaptureSeparate(binaryPath, [inputFile], problemDir);
  const durationMs = Math.round(performance.now() - start);

  return {
    buildSucceeded: true,
    buildOutput,
    buildSkipped: !rebuild,
    exitCode: run.code,
    stdout: run.stdout,
    stderr: run.stderr,
    durationMs,
    binaryPath,
  };
}

function declaredName(signature: string): string {
  const name = signature.match(/(\w+)\s*\(/)?.[1];
  if (!name) {
    throw new TemplateError(
      `No method name in signature: ${signature}`,
      createErrorContext('declaredName', { signature }),
    );
  }
  return name;
}

function runCall(signature: string | string[], harness: HarnessKind | undefined): string {
  if (Array.isArray(signature)) {
    const [construction, ...methods] = signature;
    const className = declaredName(construction);
    return [
      `run_design(lc::Design<${construction}>{}`,
      ...methods.map(declaredName).map((name) => `    .method("${name}", &${className}::${name})`),
    ]
      .join('\n')
      .concat(',\n    argc, argv);');
  }
  const method = `&Solution::${declaredName(signature)}`;
  switch (harness) {
    case 'cyclic-list':
      return `run_as<lc::CyclicList>(${method}, argc, argv);`;
    case 'in-place':
      return `run_in_place(${method}, argc, argv);`;
    default:
      return `run(${method}, argc, argv);`;
  }
}

function solutionPlaceholders(
  signature: string | string[],
  harness: HarnessKind | undefined,
): Record<string, string> {
  const signatures = Array.isArray(signature) ? signature : [signature];
  const include = '#include "leetcode.hpp"';
  return {
    CLASS_NAME: Array.isArray(signature) ? declaredName(signature[0]) : 'Solution',
    HARNESS_INCLUDE: harness === 'graph' ? `${include}\nusing Node = lc::GraphNode;` : include,
    METHODS: signatures
      .map(
        (declaration) => `${declaration} {
    // TODO: Implement your solution here
    throw std::runtime_error("Not implemented");
}`,
      )
      .join('\n\n'),
    RUN_CALL: runCall(signature, harness),
  };
}

export const cpp: LanguageDefinition = {
  extension: '.cpp',
  solutionFile: 'solution.cpp',
  extraFiles: [
    { source: 'cmakelists.tpl', output: 'CMakeLists.txt' },
    { source: 'input.tpl', output: 'input.txt' },
    { source: 'expected.tpl', output: 'expected.txt' },
  ],
  sharedFiles: [{ source: 'leetcode.hpp', output: 'leetcode.hpp' }],
  solutionPlaceholders,
  run: runCpp,
};
