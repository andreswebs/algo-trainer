/**
 * Tests that run the CLI as a separate process, to cover what calling the commands directly
 * cannot: argument parsing, exit codes, stdout versus stderr, and environment variables.
 *
 * Each test has its own home, configuration and working directory.
 *
 * @module test/cli-process
 */

import { afterEach, beforeEach, describe, it } from 'bun:test';
import { deepStrictEqual, match, ok } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmod,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  realpath,
  rm,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { ExitCode } from '../src/cli/exit-codes.ts';
import { DEFAULT_CONFIG } from '../src/config/types.ts';
import { pathExists } from '../src/utils/fs.ts';
import { VERSION } from '../src/version.ts';

const main = join(import.meta.dir, '..', 'src', 'main.ts');

interface Result {
  status: number | null;
  stdout: string;
  stderr: string;
}

describe('CLI process', () => {
  let tempDir: string;
  let cwd: string;

  function cli(args: string[], env: Record<string, string> = {}, input = ''): Result {
    const { status, stdout, stderr } = spawnSync(process.execPath, [main, ...args], {
      cwd,
      input,
      encoding: 'utf8',
      env: {
        PATH: process.env.PATH ?? '',
        HOME: tempDir,
        XDG_CONFIG_HOME: join(tempDir, 'xdg-config'),
        XDG_DATA_HOME: join(tempDir, 'xdg-data'),
        XDG_CACHE_HOME: join(tempDir, 'xdg-cache'),
        XDG_STATE_HOME: join(tempDir, 'xdg-state'),
        ...env,
      },
    });
    return { status, stdout, stderr };
  }

  function succeed(args: string[], env?: Record<string, string>, input?: string): Result {
    const result = cli(args, env, input);
    deepStrictEqual(result.status, ExitCode.SUCCESS, result.stderr);
    return result;
  }

  function fail(
    args: string[],
    status: number,
    message: RegExp,
    env?: Record<string, string>,
  ): void {
    const result = cli(args, env);
    deepStrictEqual(result.status, status, result.stderr);
    match(result.stderr, message);
    deepStrictEqual(result.stdout, '');
  }

  async function writeConfig(name: string, overrides: object): Promise<string> {
    const file = join(tempDir, name);
    await writeFile(file, JSON.stringify({ ...DEFAULT_CONFIG, ...overrides }));
    return file;
  }

  beforeEach(async () => {
    tempDir = await realpath(await mkdtemp(join(tmpdir(), 'algo-trainer-process-')));
    cwd = join(tempDir, 'cwd');
    await mkdir(cwd);
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  describe('output streams', () => {
    it('prints the version to stdout', () => {
      const { stdout, stderr } = succeed(['--version']);
      deepStrictEqual(stdout.trim(), `Algo Trainer v${VERSION}`);
      deepStrictEqual(stderr, '');
    });

    it('prints help to stderr, for the program and for a command', () => {
      for (const [args, text] of [
        [['--help'], 'COMMANDS:'],
        [['init', '--help'], '--force'],
      ] as const) {
        const { stdout, stderr } = succeed([...args]);
        ok(stderr.includes(text), stderr);
        deepStrictEqual(stdout, '');
      }
    });

    it('prints only JSON to stdout with --json', () => {
      succeed(['init']);
      deepStrictEqual(JSON.parse(succeed(['list', '--json']).stdout).problems.length > 0, true);
      deepStrictEqual(JSON.parse(succeed(['progress', '--json']).stdout).completedProblems, 0);
      deepStrictEqual(JSON.parse(succeed(['config', 'list', '--json']).stdout).language, 'cpp');
    });
  });

  describe('exit codes', () => {
    it('reports usage errors', () => {
      succeed(['init']);
      fail(['bogus'], ExitCode.USAGE_ERROR, /Unknown command: bogus/);
      fail(['challenge', '-d', 'impossible'], ExitCode.USAGE_ERROR, /Invalid difficulty/);
      fail(['challenge', 'two-sum', '-l', 'cobol'], ExitCode.USAGE_ERROR, /Invalid language/);
      fail(['hint'], ExitCode.USAGE_ERROR, /slug is required/);
      fail(['hint', 'two-sum', '--level', '9'], ExitCode.USAGE_ERROR, /Invalid hint level/);
      fail(['config', 'set'], ExitCode.USAGE_ERROR, /Key and value are required/);
      fail(['config', 'get', 'nope'], ExitCode.USAGE_ERROR, /Invalid configuration key/);
    });

    it('reports an invalid setting as a configuration error', () => {
      fail(['config', 'set', 'language', 'cobol'], ExitCode.CONFIG_ERROR, /Invalid language/);
    });

    it('reports an unknown problem', () => {
      succeed(['init']);
      fail(['challenge', 'no-such-problem'], ExitCode.PROBLEM_ERROR, /not found/);
      fail(['complete', 'no-such-problem'], ExitCode.PROBLEM_ERROR, /not found/);
    });

    it('reports a missing workspace', () => {
      for (const command of [['complete', 'two-sum'], ['hint', 'two-sum'], ['progress'], ['run']]) {
        fail(command, ExitCode.WORKSPACE_ERROR, /Workspace not initialized/);
      }
    });
  });

  describe('workflow', () => {
    it('starts, hints and completes a problem in a path with spaces', async () => {
      const workspace = join(tempDir, 'my workspace');
      succeed(['init', workspace]);
      succeed(['challenge', 'two-sum']);
      ok(await pathExists(join(workspace, 'problems', 'two-sum', 'solution.cpp')));

      match(succeed(['hint', 'two-sum']).stderr, /Level 1 of 3/);
      match(succeed(['hint', '1']).stderr, /Level 2 of 3/);

      succeed(['complete', 'two-sum']);
      ok(await pathExists(join(workspace, 'completed', 'two-sum', 'solution.cpp')));
      deepStrictEqual(await pathExists(join(workspace, 'problems', 'two-sum')), false);
      deepStrictEqual(JSON.parse(succeed(['progress', '--json']).stdout).completedProblems, 1);
    });

    it('overwrites a solution only after confirmation or with --force', async () => {
      succeed(['init']);
      succeed(['challenge', 'two-sum']);
      const solution = join(cwd, 'problems', 'two-sum', 'solution.cpp');
      const original = await readFile(solution, 'utf8');

      await writeFile(solution, 'my work');
      succeed(['challenge', 'two-sum'], {}, 'n\n');
      deepStrictEqual(await readFile(solution, 'utf8'), 'my work');
      succeed(['challenge', 'two-sum'], {}, 'y\n');
      deepStrictEqual(await readFile(solution, 'utf8'), original);

      await writeFile(solution, 'my work');
      succeed(['challenge', 'two-sum', '--force']);
      deepStrictEqual(await readFile(solution, 'utf8'), original);
    });
  });

  describe('challenge with a seed', () => {
    async function pick(args: string[], env?: Record<string, string>): Promise<string[]> {
      const workspace = await mkdtemp(join(tempDir, 'workspace-'));
      succeed(['challenge', ...args], { AT_WORKSPACE: workspace, ...env });
      return await readdir(join(workspace, 'problems'));
    }

    it('picks the same problem for the same seed, from the flag or from AT_SEED', async () => {
      const picked = await pick(['--seed', '7']);
      deepStrictEqual(await pick(['--seed', '7']), picked);
      deepStrictEqual(await pick([], { AT_SEED: '7' }), picked);
      deepStrictEqual(await pick(['--seed', '7'], { AT_SEED: '8' }), picked);

      const others = await Promise.all(['1', '2', '3', '4'].map((seed) => pick(['--seed', seed])));
      ok(new Set(others.flat()).size > 1);
    });

    it('ignores the seed when a slug is given', async () => {
      deepStrictEqual(await pick(['two-sum', '--seed', '7']), ['two-sum']);
    });

    it('rejects a seed that is not a non-negative integer, and creates nothing', async () => {
      for (const seed of ['x', '-1', '1.5', '1e3', '', '18446744073709551616']) {
        fail(['challenge', `--seed=${seed}`], ExitCode.USAGE_ERROR, new RegExp(`"${seed}"`));
      }
      fail(['challenge'], ExitCode.USAGE_ERROR, /Invalid AT_SEED: "-1"/, { AT_SEED: '-1' });
      deepStrictEqual(await readdir(cwd), []);
    });
  });

  describe('SOURCE_DATE_EPOCH', () => {
    const env = { SOURCE_DATE_EPOCH: '1767225600', TZ: 'UTC' };

    async function filesOf(root: string): Promise<Record<string, string>> {
      const entries = await readdir(root, { recursive: true, withFileTypes: true });
      const files = entries.filter((entry) => entry.isFile());
      return Object.fromEntries(
        await Promise.all(
          files.map(async ({ parentPath, name }) => {
            const file = join(parentPath, name);
            return [relative(root, file), await readFile(file, 'utf8')] as const;
          }),
        ),
      );
    }

    it('makes two runs write identical files', async () => {
      const [first, second] = [join(tempDir, 'first'), join(tempDir, 'second')];
      for (const workspace of [first, second]) {
        succeed(['challenge', 'two-sum'], { ...env, AT_WORKSPACE: workspace });
      }
      const files = await filesOf(first);
      deepStrictEqual(await filesOf(second), files);
      deepStrictEqual(
        JSON.parse(files['problems/two-sum/.problem.json']).generatedAt,
        '2026-01-01T00:00:00.000Z',
      );
    });

    it('fixes the name of the second archive of a problem', async () => {
      for (let i = 0; i < 2; i++) {
        succeed(['challenge', 'two-sum'], env);
        succeed(['complete', 'two-sum'], env);
      }
      deepStrictEqual((await readdir(join(cwd, 'completed'))).sort(), [
        'two-sum',
        'two-sum-20260101-000000',
      ]);
    });

    it('rejects a value that is not a non-negative integer', () => {
      for (const value of ['x', '-1', '1.5', '99999999999999']) {
        fail(['list'], ExitCode.USAGE_ERROR, new RegExp(`Invalid SOURCE_DATE_EPOCH: "${value}"`), {
          SOURCE_DATE_EPOCH: value,
        });
      }
    });
  });

  describe('without a configured workspace', () => {
    it('progress and hint use the current directory', () => {
      succeed(['init']);
      succeed(['challenge', 'two-sum']);
      deepStrictEqual(JSON.parse(succeed(['progress', '--json']).stdout).currentProblems, 1);
      match(succeed(['hint', 'two-sum']).stderr, /Level 1 of 3/);
      match(succeed(['hint', 'two-sum']).stderr, /Level 2 of 3/);
    });
  });

  describe('--config', () => {
    it('reads and writes the given file, and wins over AT_CONFIG_PATH', async () => {
      const file = await writeConfig('flag.json', { workspace: '/from-flag' });
      const other = await writeConfig('env.json', { workspace: '/from-env' });
      const env = { AT_CONFIG_PATH: other };

      const list = ['config', 'list', '--json'];
      deepStrictEqual(JSON.parse(succeed(list, env).stdout).workspace, '/from-env');
      deepStrictEqual(
        JSON.parse(succeed(['--config', file, ...list], env).stdout).workspace,
        '/from-flag',
      );

      succeed(['config', 'set', 'preferences.autoSave', 'false', '--config', file], env);
      deepStrictEqual(JSON.parse(await readFile(file, 'utf8')).preferences.autoSave, false);
      deepStrictEqual(JSON.parse(await readFile(other, 'utf8')).preferences.autoSave, true);
    });

    it('rejects a missing path', () => {
      fail(['list', '--config'], ExitCode.USAGE_ERROR, /--config requires a file path/);
      fail(['list', '--config='], ExitCode.USAGE_ERROR, /--config requires a file path/);
    });

    it('leaves -c to the commands, where it means category', async () => {
      const long = succeed(['list', '--category', 'array', '--json']).stdout;
      deepStrictEqual(succeed(['list', '-c', 'array', '--json']).stdout, long);
      deepStrictEqual(await pathExists(join(cwd, 'array')), false);

      succeed(['init']);
      deepStrictEqual(
        succeed(['progress', '-c']).stderr,
        succeed(['progress', '--category']).stderr,
      );
      ok(succeed(['progress', '-c']).stderr !== succeed(['progress']).stderr);
    });
  });

  describe('output settings', () => {
    const emoji = /\p{Extended_Pictographic}/u;

    function outputs(flags: string[], env?: Record<string, string>): string {
      return [
        ['hint', 'two-sum', '--level', '1'],
        ['hint', 'two-sum'],
        ['hint', 'two-sum', '--all'],
        ['hint', 'two-sum'],
        ['list'],
      ]
        .map((args) => succeed([...args, ...flags], env).stderr)
        .join('');
    }

    beforeEach(() => {
      succeed(['init']);
      succeed(['challenge', 'two-sum']);
    });

    it('uses emoji unless a flag, a variable or the configuration disables them', () => {
      match(outputs([]), emoji);
      match(outputs([], { AT_NO_EMOJI: '0' }), emoji);
      deepStrictEqual(outputs(['--no-emoji']).match(emoji), null);
      deepStrictEqual(outputs([], { AT_NO_EMOJI: '1' }).match(emoji), null);
      succeed(['config', 'set', 'preferences.useEmoji', 'false']);
      deepStrictEqual(outputs([]).match(emoji), null);
    });

    it('applies the quiet and verbose variables, and flags win over them', () => {
      const info = /Generating files/;
      const challenge = ['challenge', 'two-sum', '--force'];
      match(succeed(challenge).stderr, info);
      deepStrictEqual(succeed(challenge, { AT_QUIET: '1' }).stderr.match(info), null);
      match(succeed([...challenge, '--verbose'], { AT_QUIET: '1' }).stderr, info);
    });

    it('prints no color codes when the output is not a terminal', () => {
      ok(!outputs([]).includes('\x1b['));
    });
  });

  describe('environment variables', () => {
    it('AT_WORKSPACE selects the workspace without changing the configuration', async () => {
      const workspace = join(tempDir, 'from-env');
      succeed(['init'], { AT_WORKSPACE: workspace });
      ok(await pathExists(join(workspace, 'problems')));
      deepStrictEqual(await pathExists(join(cwd, 'problems')), false);
      deepStrictEqual(JSON.parse(succeed(['config', 'list', '--json']).stdout).workspace, '');
    });

    it('rejects an invalid AT_LANGUAGE', () => {
      fail(['list'], ExitCode.USAGE_ERROR, /Invalid AT_LANGUAGE/, { AT_LANGUAGE: 'cobol' });
    });
  });

  it('list counts all matching problems, not only those shown', () => {
    const { total } = JSON.parse(succeed(['list', '--json']).stdout);
    const limited = succeed(['list', '--limit', '2']).stderr;
    ok(limited.includes(`Total: ${total} problems`), limited);
    ok(limited.includes('Showing the first 2.'), limited);
    const all = succeed(['list', '--limit', String(total)]).stderr;
    ok(all.includes(`Total: ${total} problems`), all);
    ok(!all.includes('Showing the first'), all);
  });

  describe('run', () => {
    async function runWithOutput(output: string): Promise<Result> {
      const dir = join(cwd, 'problems', 'two-sum');
      const binary = join(dir, 'bin', 'two-sum');
      await mkdir(join(dir, 'bin'), { recursive: true });
      await writeFile(binary, `#!/bin/sh\nprintf '${output}'\n`);
      await chmod(binary, 0o755);
      return cli(['run', 'two-sum', '--no-build']);
    }

    it('accepts another order only when the problem allows it', async () => {
      succeed(['init']);
      succeed(['challenge', 'two-sum']);
      const { status, stderr } = await runWithOutput('[1,0]\\n---\\n[1,2]\\n---\\n[1,0]\\n');
      deepStrictEqual(status, ExitCode.SUCCESS, stderr);
      match(stderr, /in a different order/);
    });

    it('rejects other results and says that the order does not matter', async () => {
      succeed(['init']);
      succeed(['challenge', 'two-sum']);
      const { status, stderr } = await runWithOutput('[1,3]\\n---\\n[1,2]\\n---\\n[1,0]\\n');
      deepStrictEqual(status, ExitCode.GENERAL_ERROR);
      match(stderr, /accepts the results in any order/);
    });
  });
});
