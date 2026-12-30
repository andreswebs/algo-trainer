/**
 * Runs the process-level cases under test/cases/, described in test/cases/README.md.
 *
 * AT_TEST_BINARY names the program to run in place of the source. AT_CASES_UPDATE=1 records the
 * actual output as the expected one. AT_TEST_RUST=1 says that the program is the Rust one, and
 * AT_TEST_PENDING=1 runs the cases that it does not pass yet.
 *
 * @module test/cases
 */

import { describe, test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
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
import { dirname, join, relative } from 'node:path';
import { pathExists } from '../src/utils/fs.ts';

interface Invocation {
  args: string[];
  stdin?: string;
  cwd?: string;
  env?: Record<string, string>;
}

type SetupStep =
  | Invocation
  | { file: string; content: string; mode?: string }
  | { mkdir: string }
  | { remove: string }
  | { chmod: string; mode: string };

interface Case extends Invocation {
  exit_code: number;
  needs?: string[];
  stdout_lines?: string[];
  stderr_lines?: string[];
  absent?: string[];
  setup?: SetupStep[];
}

interface Result {
  status: number;
  stdout: string;
  stderr: string;
}

const CASE_KEYS = [
  'args',
  'stdin',
  'cwd',
  'env',
  'exit_code',
  'needs',
  'stdout_lines',
  'stderr_lines',
  'absent',
  'setup',
];

const CASES_DIR = join(import.meta.dir, 'cases');
const TIMEOUT_MS = 120_000;

const binary = process.env.AT_TEST_BINARY;
const update = process.env.AT_CASES_UPDATE === '1';
const rust = process.env.AT_TEST_RUST === '1';
const pending = process.env.AT_TEST_PENDING === '1';
const program = binary ? [binary] : [process.execPath, join(import.meta.dir, '../src/main.ts')];

async function run(root: string, invocation: Invocation): Promise<Result> {
  const child = Bun.spawn([...program, ...invocation.args], {
    cwd: join(root, invocation.cwd ?? '.'),
    stdin: new Blob([invocation.stdin ?? '']),
    stdout: 'pipe',
    stderr: 'pipe',
    env: {
      PATH: process.env.PATH ?? '',
      HOME: join(root, 'home'),
      XDG_CONFIG_HOME: join(root, 'xdg/config'),
      XDG_DATA_HOME: join(root, 'xdg/data'),
      XDG_CACHE_HOME: join(root, 'xdg/cache'),
      XDG_STATE_HOME: join(root, 'xdg/state'),
      TZ: 'UTC',
      AT_SEED: '7',
      SOURCE_DATE_EPOCH: '1767225600',
      ...invocation.env,
    },
  });
  const [stdout, stderr, status] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ]);
  return { status, stdout, stderr };
}

async function prepare(root: string, step: SetupStep): Promise<void> {
  if ('args' in step) {
    const { status, stderr } = await run(root, step);
    deepStrictEqual(status, 0, `setup step failed: ${step.args.join(' ')}\n${stderr}`);
  } else if ('file' in step) {
    const file = join(root, step.file);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, step.content);
    if (step.mode) await chmod(file, Number.parseInt(step.mode, 8));
  } else if ('mkdir' in step) {
    await mkdir(join(root, step.mkdir), { recursive: true });
  } else if ('remove' in step) {
    await rm(join(root, step.remove), { recursive: true });
  } else {
    await chmod(join(root, step.chmod), Number.parseInt(step.mode, 8));
  }
}

/** Replaces what differs between two runs or two machines. */
function normalize(text: string, root: string): string {
  return text
    .replaceAll(root, '<TMP>')
    .replace(/\b\d+ms\b/g, '<N>ms')
    .replace(/\bplatform: \w+/g, 'platform: <OS>');
}

async function listFiles(dir: string): Promise<string[]> {
  if (!(await pathExists(dir))) return [];
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)));
}

async function compare(expectedFile: string, actual: string, label: string): Promise<void> {
  if (update) {
    await writeFile(expectedFile, actual);
  } else {
    deepStrictEqual(actual, await readFile(expectedFile, 'utf8'), label);
  }
}

async function runCase(name: string, source: string): Promise<void> {
  const dir = join(CASES_DIR, name);
  const root = await realpath(await mkdtemp(join(tmpdir(), 'algo-trainer-case-')));
  try {
    const spec = Bun.TOML.parse(source.replaceAll('<TMP>', root)) as unknown as Case;
    deepStrictEqual(
      Object.keys(spec).filter((key) => !CASE_KEYS.includes(key)),
      [],
      'unknown keys in case.toml',
    );

    for (const step of spec.setup ?? []) await prepare(root, step);
    const result = await run(root, spec);
    deepStrictEqual(result.status, spec.exit_code, `exit code\n${result.stdout}${result.stderr}`);

    for (const stream of ['stdout', 'stderr'] as const) {
      const actual = normalize(result[stream], root);
      const lines = spec[`${stream}_lines`];
      if (lines) {
        for (const line of lines) {
          ok(
            actual.split('\n').includes(line.replaceAll(root, '<TMP>')),
            `${stream} lacks the line: ${line}\n${actual}`,
          );
        }
      } else if (!spec.needs && (update || (await pathExists(join(dir, stream))))) {
        await compare(join(dir, stream), actual, stream);
      }
    }

    for (const file of await listFiles(join(dir, 'out'))) {
      const actual = normalize(await readFile(join(root, file), 'utf8'), root);
      await compare(join(dir, 'out', file), actual, file);
    }
    for (const file of spec.absent ?? []) {
      deepStrictEqual(await pathExists(join(root, file)), false, `${file} must not exist`);
    }
  } finally {
    await Bun.$`chmod -R u+rwX ${root}`.quiet();
    await rm(root, { recursive: true, force: true });
  }
}

const names = readdirSync(CASES_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

/** Reads a list of case names, one per line. */
function readList(file: string): Set<string> {
  const listed = readFileSync(join(CASES_DIR, file), 'utf8').split('\n').filter(Boolean);
  const unknown = listed.filter((name) => !names.includes(name));
  deepStrictEqual(unknown, [], `${file} names cases that do not exist`);
  return new Set(listed);
}

const rustOnly = readList('rust-only.txt');
const rustPending = readList('rust-pending.txt');

function isSkipped(name: string): boolean {
  return rust ? rustPending.has(name) && !pending : rustOnly.has(name);
}

describe.concurrent('cases', () => {
  for (const name of names) {
    const source = readFileSync(join(CASES_DIR, name, 'case.toml'), 'utf8');
    const { needs = [] } = Bun.TOML.parse(source) as Partial<Case>;
    const runnable = !isSkipped(name) && needs.every((tool) => Bun.which(tool) !== null);
    test.skipIf(!runnable)(name, () => runCase(name, source), TIMEOUT_MS);
  }
});
