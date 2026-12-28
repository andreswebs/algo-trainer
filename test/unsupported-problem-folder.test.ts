/**
 * Tests for problem folders whose metadata names a language that is not supported.
 *
 * They run the CLI as a subprocess, because the overwrite prompt reads standard input.
 *
 * @module test/unsupported-problem-folder
 */

import { afterEach, beforeEach, describe, it } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ExitCode } from '../src/cli/exit-codes.ts';
import { pathExists } from '../src/utils/fs.ts';

const main = join(import.meta.dir, '..', 'src', 'main.ts');
const metadata = JSON.stringify({
  problemId: '1',
  slug: 'two-sum',
  language: 'python',
  generatedAt: '2026-01-01T00:00:00.000Z',
  templateStyle: 'documented',
  lastModified: '2026-01-01T00:00:00.000Z',
});

describe('problem folder in an unsupported language', () => {
  let tempDir: string;
  let folder: string;

  function cli(args: string[], input = ''): { status: number | null; output: string } {
    const env = Object.fromEntries(
      Object.entries(process.env).filter(([key]) => !key.startsWith('AT_')),
    );
    const { status, stdout, stderr } = spawnSync(process.execPath, [main, ...args], {
      input,
      encoding: 'utf8',
      env: { ...env, XDG_CONFIG_HOME: join(tempDir, 'config'), AT_WORKSPACE: tempDir },
    });
    return { status, output: stdout + stderr };
  }

  async function folderContents(): Promise<Record<string, string>> {
    const contents: Record<string, string> = {};
    for (const name of (await readdir(folder)).sort()) {
      contents[name] = await readFile(join(folder, name), 'utf8');
    }
    return contents;
  }

  async function readLanguage(): Promise<unknown> {
    return JSON.parse(await readFile(join(folder, '.problem.json'), 'utf8')).language;
  }

  beforeEach(async () => {
    tempDir = await mkdtemp(join(tmpdir(), 'algo-trainer-unsupported-'));
    folder = join(tempDir, 'problems', 'two-sum');
    for (const dir of ['problems/two-sum', 'completed', 'templates', 'config']) {
      await mkdir(join(tempDir, dir), { recursive: true });
    }
    await writeFile(join(folder, 'solution.py'), 'my work\n');
    await writeFile(join(folder, 'README.md'), 'my notes\n');
    await writeFile(join(folder, '.problem.json'), metadata);
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  it('run names the language and suggests starting again', () => {
    const { status, output } = cli(['run', 'two-sum']);
    deepStrictEqual(status, ExitCode.WORKSPACE_ERROR, output);
    ok(output.includes('python'), output);
    ok(output.includes('algo-trainer challenge two-sum --force'), output);
  });

  it('run suggests the existing C++ solution instead of overwriting it', async () => {
    await writeFile(join(folder, 'solution.cpp'), '// my C++ work\n');

    const { status, output } = cli(['run', 'two-sum']);
    deepStrictEqual(status, ExitCode.WORKSPACE_ERROR, output);
    ok(output.includes('algo-trainer run two-sum --language cpp'), output);
    ok(!output.includes('--force'), output);
  });

  it('run uses C++ when the flag says so', () => {
    const { output } = cli(['run', 'two-sum', '--language', 'cpp']);
    ok(output.includes('Language: cpp'), output);
    ok(output.includes('Missing CMakeLists.txt'), output);
  });

  it('run rejects an unknown --language as a usage error', () => {
    const { status, output } = cli(['run', 'two-sum', '--language', 'cobol']);
    deepStrictEqual(status, ExitCode.USAGE_ERROR, output);
    ok(output.includes('Invalid language: cobol'), output);
    ok(output.includes('Valid languages: cpp'), output);
  });

  it('challenge changes nothing when the overwrite is declined', async () => {
    const before = await folderContents();
    const { output } = cli(['challenge', 'two-sum']);
    ok(output.includes('already exists'), output);
    ok(output.includes('python'), output);
    ok(output.includes('Operation cancelled'), output);
    deepStrictEqual(await folderContents(), before);
  });

  for (const [name, args, input] of [
    ['confirmed', ['challenge', 'two-sum'], 'y\n'],
    ['forced', ['challenge', 'two-sum', '--force'], ''],
  ] as const) {
    it(`challenge writes a complete C++ folder when ${name}, and keeps the old solution`, async () => {
      const { status, output } = cli([...args], input);
      deepStrictEqual(status, ExitCode.SUCCESS, output);
      deepStrictEqual((await readdir(folder)).sort(), [
        '.problem.json',
        'CMakeLists.txt',
        'README.md',
        'expected.txt',
        'input.txt',
        'leetcode.hpp',
        'solution.cpp',
        'solution.py',
      ]);
      deepStrictEqual(await readLanguage(), 'cpp');
      ok((await readFile(join(folder, 'README.md'), 'utf8')).startsWith('# Two Sum'));
      deepStrictEqual(await readFile(join(folder, 'solution.py'), 'utf8'), 'my work\n');
    });
  }

  it('complete explains the language instead of reporting a missing problem', async () => {
    const { status, output } = cli(['complete', 'two-sum']);
    deepStrictEqual(status, ExitCode.WORKSPACE_ERROR, output);
    ok(output.includes('python'), output);
    ok(output.includes('algo-trainer challenge two-sum --force'), output);
    ok(!output.includes('not found in workspace'), output);
    ok(await pathExists(folder));
  });

  it('hint shows the hint without recording it', async () => {
    const { status, output } = cli(['hint', 'two-sum']);
    deepStrictEqual(status, ExitCode.SUCCESS, output);
    ok(output.toLowerCase().includes('hint'), output);
    deepStrictEqual(await readFile(join(folder, '.problem.json'), 'utf8'), metadata);
  });

  it('a folder without readable metadata still counts as missing', async () => {
    await writeFile(join(folder, '.problem.json'), 'not json');
    const { status, output } = cli(['complete', 'two-sum']);
    deepStrictEqual(status, ExitCode.PROBLEM_ERROR, output);
    ok(output.includes('not found in workspace'), output);
  });
});
