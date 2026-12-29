/**
 * Run command handler
 *
 * Builds and executes the scaffolded solution for a problem, then optionally
 * diffs the output against `expected.txt`. Currently implemented for C++
 * (leetcode-driver harness); other languages return a clear error.
 *
 * @module cli/commands/run
 */

import { readFile, realpath } from 'node:fs/promises';
import { basename, join } from 'node:path';
import type { Args } from '@std/cli/parse-args';
import type { Context } from '../../context.ts';
import type { RunResult } from '../../language/types.ts';
import { diffStrings, outputMatches, runSolution } from '../../runner/runner.ts';
import {
  type CommandResult,
  isSupportedLanguage,
  type OutputOrder,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from '../../types/global.ts';
import { pathExists } from '../../utils/fs.ts';
import { type Logger, outputData } from '../../utils/output.ts';
import { readFolderLanguage, unsupportedFolderError } from '../../workspace/folder-language.ts';
import { ExitCode, getExitCodeForError } from '../exit-codes.ts';
import { showCommandHelp } from './help.ts';
import { requireProblemManager, requireWorkspace } from './shared.ts';

function showHelp(logger: Logger): void {
  showCommandHelp(logger, {
    name: 'run',
    description: 'Build and run the scaffolded solution; diff against expected.txt',
    usage: [
      'algo-trainer run [<slug>]',
      'algo-trainer run --no-build',
      'algo-trainer run two-sum --input custom.txt',
    ],
    options: [
      {
        flags: '-l, --language <lang>',
        description: 'Override the language detected from .problem.json',
      },
      {
        flags: '-i, --input <path>',
        description: 'Input file (default: input.txt inside the problem dir)',
      },
      {
        flags: '-e, --expected <path>',
        description: 'Expected output file (default: expected.txt). Skip diff with --no-diff',
      },
      { flags: '--no-build', description: 'Skip cmake configure + build steps' },
      { flags: '--no-diff', description: 'Skip diff against expected.txt; just print stdout' },
      { flags: '-h, --help', description: 'Show this help message' },
    ],
    examples: [
      {
        command: 'algo-trainer run',
        description: 'Run the problem in the current directory',
      },
      {
        command: 'algo-trainer run two-sum',
        description: 'Run two-sum from anywhere inside the workspace',
      },
      {
        command: 'algo-trainer run two-sum --no-build',
        description: 'Re-execute the existing binary without rebuilding',
      },
      {
        command: 'algo-trainer run two-sum --no-diff',
        description: 'Just print stdout; ignore expected.txt',
      },
    ],
  });
}

interface RunCommandOptions {
  slug: string | undefined;
  language: string | undefined;
  inputPath: string | undefined;
  expectedPath: string | undefined;
  noBuild: boolean;
  noDiff: boolean;
}

function extractRunOptions(args: Args): RunCommandOptions {
  const positional = args._.slice(1);
  return {
    slug: positional[0] as string | undefined,
    language: (args.language || args.l) as string | undefined,
    inputPath: (args.input || args.i) as string | undefined,
    expectedPath: (args.expected || args.e) as string | undefined,
    // parseArgs flips negatable booleans (default true); falsy means "passed --no-X"
    noBuild: args.build === false,
    noDiff: args.diff === false,
  };
}

/**
 * Resolve a file path: return `fallback` when undefined, absolute paths as-is,
 * relative paths joined against `cwd`.
 */
function resolveFilePath(
  path: string | undefined,
  fallback: string,
  cwd: string = process.cwd(),
): string {
  if (path === undefined) return fallback;
  if (path.startsWith('/')) return path;
  return join(cwd, path);
}

/**
 * Determine language for a problem directory.
 *
 * Priority: explicit flag → .problem.json `language` field → defaultLang.
 *
 * @throws {WorkspaceError} If the folder was created in an unsupported language
 */
// fallow-ignore-next-line unused-export -- test/cli/commands/run.test.ts
export async function resolveRunLanguage(
  problemDir: string,
  explicitLang: SupportedLanguage | undefined,
  defaultLang: SupportedLanguage,
): Promise<SupportedLanguage> {
  if (explicitLang) return explicitLang;

  const folder = await readFolderLanguage(problemDir);
  if (folder.status === 'unsupported') {
    throw await unsupportedFolderError(problemDir, folder.value);
  }
  return folder.status === 'supported' ? folder.language : defaultLang;
}

/**
 * Resolve which problem directory to run against.
 *
 * Priority:
 *   1. If `slug` was given, expect `<workspace>/problems/<slug>` to exist.
 *   2. Otherwise, walk up from the current working directory until we find a
 *      directory containing a `.problem.json` file — that's the problem dir.
 */
async function resolveProblemDir(
  slug: string | undefined,
  workspaceProblemsDir: string,
): Promise<{ dir: string; resolvedFrom: 'slug' | 'cwd' }> {
  if (slug) {
    const dir = join(workspaceProblemsDir, slug);
    if (!(await pathExists(dir))) {
      throw new Error(
        `No scaffolded problem at ${dir}. Run 'algo-trainer challenge ${slug}' first.`,
      );
    }
    return { dir, resolvedFrom: 'slug' };
  }

  // Walk up from cwd
  let current = process.cwd();
  for (let i = 0; i < 10; i++) {
    if (await pathExists(join(current, '.problem.json'))) {
      return { dir: current, resolvedFrom: 'cwd' };
    }
    const parent = join(current, '..');
    if (parent === current) break;
    current = await realpath(parent).catch(() => parent);
  }

  throw new Error(
    "Couldn't determine which problem to run. Pass a slug (e.g. 'algo-trainer run two-sum') or cd into a problem directory.",
  );
}

function reportRunFailure(logger: Logger, result: RunResult): CommandResult {
  logger.error(`Binary exited with code ${result.exitCode} after ${result.durationMs}ms`);
  if (result.stderr) {
    logger.log('--- stderr ---');
    logger.log(result.stderr);
  }
  if (result.stdout) {
    logger.log('--- stdout ---');
    logger.log(result.stdout);
  }
  return { success: false, exitCode: ExitCode.GENERAL_ERROR };
}

async function readOutputOrder(ctx: Context, problemDir: string): Promise<OutputOrder> {
  const manager = await requireProblemManager(ctx);
  return manager.getBySlug(basename(problemDir))?.outputOrder ?? 'exact';
}

async function checkDiff(
  ctx: Context,
  stdout: string,
  expectedFile: string,
  durationMs: number,
  problemDir: string,
): Promise<CommandResult> {
  const { logger } = ctx;
  if (!(await pathExists(expectedFile))) {
    logger.info(
      `No expected.txt at ${expectedFile} — skipping diff. Run with --no-diff to silence this.`,
    );
    logger.info(`Run completed in ${durationMs}ms`);
    return { success: true, exitCode: ExitCode.SUCCESS };
  }

  const expected = await readFile(expectedFile, 'utf8');
  if (expected === stdout) {
    logger.info(`PASS — output matches expected.txt (${durationMs}ms)`);
    return { success: true, exitCode: ExitCode.SUCCESS };
  }

  const order = await readOutputOrder(ctx, problemDir);
  if (outputMatches(expected, stdout, order)) {
    logger.info(`PASS — output matches expected.txt in a different order (${durationMs}ms)`);
    return { success: true, exitCode: ExitCode.SUCCESS };
  }

  logger.error('FAIL — output does not match expected.txt');
  if (order !== 'exact') logger.info('This problem accepts the results in any order.');
  logger.log('--- diff (- expected, + actual) ---');
  logger.log(diffStrings(expected, stdout));
  return { success: false, exitCode: ExitCode.GENERAL_ERROR };
}

export async function runCommand(args: Args, ctx: Context): Promise<CommandResult> {
  const { logger } = ctx;
  if (args.help || args.h) {
    showHelp(logger);
    return { success: true, exitCode: ExitCode.SUCCESS };
  }

  try {
    const opts = extractRunOptions(args);
    const explicitLang = opts.language;
    if (explicitLang !== undefined && !isSupportedLanguage(explicitLang)) {
      logger.error(`Invalid language: ${explicitLang}`);
      logger.info(`Valid languages: ${SUPPORTED_LANGUAGES.join(', ')}`);
      return { success: false, exitCode: ExitCode.USAGE_ERROR };
    }

    const structure = await requireWorkspace(ctx);

    let problemDir: string;
    let language: SupportedLanguage;
    try {
      const resolved = await resolveProblemDir(opts.slug, structure.problems);
      problemDir = resolved.dir;
      const defaultLang = ctx.config.getConfig().language;
      language = await resolveRunLanguage(problemDir, explicitLang, defaultLang);
    } catch (err) {
      logger.error(err instanceof Error ? err.message : String(err));
      return { success: false, exitCode: ExitCode.WORKSPACE_ERROR };
    }

    const cwd = process.cwd();
    const inputFile = resolveFilePath(opts.inputPath, join(problemDir, 'input.txt'), cwd);

    logger.info(`Problem: ${problemDir}`);
    logger.info(`Language: ${language}`);
    logger.info(`Input: ${inputFile}`);
    if (opts.noBuild) logger.info('Skipping build (--no-build)');

    const result = await runSolution(language, {
      problemDir,
      inputFile,
      rebuild: !opts.noBuild,
    });

    if (!result.buildSucceeded) {
      logger.error('Build failed:');
      logger.log(result.buildOutput);
      return { success: false, exitCode: ExitCode.GENERAL_ERROR };
    }

    if (result.exitCode !== 0) return reportRunFailure(logger, result);

    // Success path: print stdout to stdout for the user / scripting.
    outputData(result.stdout.endsWith('\n') ? result.stdout.slice(0, -1) : result.stdout);
    if (result.stderr) {
      logger.log('--- stderr ---');
      logger.log(result.stderr);
    }

    if (opts.noDiff) {
      logger.info(`Run completed in ${result.durationMs}ms (diff skipped)`);
      return { success: true, exitCode: ExitCode.SUCCESS };
    }

    const expectedFile = resolveFilePath(opts.expectedPath, join(problemDir, 'expected.txt'), cwd);
    return await checkDiff(ctx, result.stdout, expectedFile, result.durationMs, problemDir);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Run failed: ${message}`);
    return { success: false, exitCode: getExitCodeForError(error) };
  }
}
