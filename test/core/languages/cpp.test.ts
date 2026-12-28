/**
 * Builds and runs scaffolded C++ solutions with the real toolchain.
 *
 * @module test/core/languages/cpp
 */

import { afterEach, beforeEach, describe, it } from 'bun:test';
import { deepStrictEqual, notDeepStrictEqual, ok } from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cpp } from '../../../src/core/languages/cpp.ts';
import { ProblemManager } from '../../../src/core/mod.ts';
import { getProblemPaths } from '../../../src/core/workspace/files.ts';
import { generateProblemFiles } from '../../../src/core/workspace/generation.ts';

const BUILD_TIMEOUT_MS = 120_000;

const manager = new ProblemManager({ loadCustomProblems: false });
await manager.init();

describe.skipIf(Bun.which('cmake') === null)('C++ solution', () => {
  let workspaceRoot: string;

  beforeEach(async () => {
    workspaceRoot = await mkdtemp(join(tmpdir(), 'algo-trainer-cpp-'));
  });

  afterEach(async () => {
    await rm(workspaceRoot, { recursive: true, force: true });
  });

  async function runSolution(
    slug: string,
    body: string,
  ): Promise<{ stdout: string; expected: string }> {
    const problem = manager.list().problems.find((candidate) => candidate.slug === slug);
    ok(problem);
    await generateProblemFiles({
      problem,
      workspaceRoot,
      language: 'cpp',
      templateStyle: 'minimal',
    });

    const { dir, solutionFile } = getProblemPaths(
      { rootDir: workspaceRoot, language: 'cpp' },
      slug,
    );
    const placeholder = 'throw std::runtime_error("Not implemented");';
    const solution = await readFile(solutionFile, 'utf8');
    ok(solution.includes(placeholder));
    await writeFile(solutionFile, solution.replace(placeholder, body));

    const result = await cpp.run({
      problemDir: dir,
      inputFile: join(dir, 'input.txt'),
      rebuild: true,
    });
    deepStrictEqual(result.exitCode, 0, result.buildOutput + result.stderr);
    const expected = await readFile(join(dir, 'expected.txt'), 'utf8');
    return { stdout: result.stdout.trim(), expected: expected.trim() };
  }

  it(
    'that returns void prints the expected output when it is correct',
    async () => {
      const { stdout, expected } = await runSolution('reverse-string', 'ranges::reverse(s);');
      deepStrictEqual(stdout, expected);
    },
    BUILD_TIMEOUT_MS,
  );

  it(
    'that returns void prints something else when it is wrong',
    async () => {
      const { stdout, expected } = await runSolution('reverse-string', '(void)s;');
      notDeepStrictEqual(stdout, expected);
    },
    BUILD_TIMEOUT_MS,
  );

  it(
    'uses the standard library without an include',
    async () => {
      const { stdout, expected } = await runSolution(
        'two-sum',
        `unordered_map<int, int> seen;
        for (int i = 0; i < static_cast<int>(nums.size()); i++) {
            if (seen.contains(target - nums[i])) return {seen[target - nums[i]], i};
            seen[nums[i]] = i;
        }
        return {};`,
      );
      deepStrictEqual(stdout, expected);
    },
    BUILD_TIMEOUT_MS,
  );
});
