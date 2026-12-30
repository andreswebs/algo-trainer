/**
 * Complete command handler
 *
 * Marks a problem as completed by archiving it from the current workspace
 * to the completed directory. Supports interactive prompts for problem selection.
 *
 * @module cli/commands/complete
 */

import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Args } from '@std/cli/parse-args';
import type { Context } from '../../context.ts';
import { CommandError, createErrorContext, ProblemError, WorkspaceError } from '../../error.ts';
import {
  type CommandResult,
  isSupportedLanguage,
  type ProblemQuery,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
  type WorkspaceStructure,
} from '../../types/global.ts';
import type { Logger } from '../../utils/output.ts';
import { archiveProblem } from '../../workspace/archive.ts';
import { readFolderLanguage, unsupportedFolderError } from '../../workspace/folder-language.ts';
import { problemExists } from '../../workspace/generation.ts';
import { getWorkspaceStructure } from '../../workspace/manager.ts';
import { appendNotes } from '../../workspace/notes.ts';
import { WORKSPACE_RULES } from '../../workspace/types.ts';
import { ExitCode } from '../exit-codes.ts';
import { promptSelect, promptText } from '../prompts.ts';
import { showCommandHelp } from './help.ts';
import {
  createProblemManager,
  formatProblemSummary,
  requireWorkspace,
  resolveProblem,
} from './shared.ts';

function showHelp(logger: Logger): void {
  showCommandHelp(logger, {
    name: 'complete',
    description: 'Mark a problem as completed and archive it',
    usage: ['algo-trainer complete <slug>', 'algo-trainer complete'],
    options: [
      { flags: '-n, --notes <text>', description: 'Add notes to NOTES.md of the problem' },
      {
        flags: '-l, --language <lang>',
        description: 'Language of the solution to complete (default: configured language)',
      },
      {
        flags: '--no-archive',
        description: "Keep files in current (don't move)",
      },
      { flags: '-h, --help', description: 'Show this help message' },
    ],
    examples: [
      {
        command: 'algo-trainer complete two-sum',
        description: 'Mark "two-sum" as completed',
      },
      {
        command: 'algo-trainer complete',
        description: 'Complete current problem (interactive)',
      },
      {
        command: 'algo-trainer complete two-sum -n "Great problem!"',
        description: 'Complete with notes',
      },
      {
        command: 'algo-trainer complete --no-archive',
        description: 'Mark as complete without archiving',
      },
    ],
  });
}

interface CompleteOptions {
  problemSlug: string | undefined;
  notes: string | undefined;
  noArchive: boolean;
  language: string | undefined;
}

function extractCompleteOptions(args: Args): CompleteOptions {
  const positionalArgs = args._.slice(1);
  return {
    problemSlug: positionalArgs[0] as string | undefined,
    notes: args.notes as string | undefined,
    noArchive: Boolean(args['no-archive']),
    language: args.language as string | undefined,
  };
}

/**
 * Resolves the target problem slug from args or by scanning the workspace.
 * Auto-selects if only one problem is present; prompts for multiple.
 * Throws ProblemError if no problems found, CommandError if no selection made.
 */
async function resolveTargetProblem(
  ctx: Context,
  options: CompleteOptions,
  structure: WorkspaceStructure,
): Promise<string> {
  const { logger } = ctx;
  if (options.problemSlug) {
    try {
      const manager = createProblemManager(ctx);
      await manager.init();
      const problem = resolveProblem(options.problemSlug, manager, structure.root);
      if (problem) {
        return problem.slug;
      }
    } catch {
      // If resolution fails, continue with provided slug
    }
    return options.problemSlug;
  }

  const entries: string[] = [];
  try {
    for (const entry of await readdir(structure.problems, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        entries.push(entry.name);
      }
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new CommandError(
      `Failed to read problems directory: ${errorMessage}`,
      createErrorContext('resolveTargetProblem', { error: errorMessage }),
    );
  }

  if (entries.length === 0) {
    throw new ProblemError(
      'No problems found in workspace',
      createErrorContext('resolveTargetProblem', { workspace: structure.problems }),
    );
  }

  if (entries.length === 1) {
    logger.info(`Auto-selected problem: ${entries[0]}`);
    return entries[0];
  }

  const selected = await promptSelect(ctx.input, 'Select problem to complete:', entries);
  if (!selected) {
    throw new CommandError(
      'No problem selected',
      createErrorContext('resolveTargetProblem', { workspace: structure.problems }),
    );
  }
  return selected;
}

/**
 * Validates that the problem exists in the workspace.
 * Throws ProblemError if the problem files are not found, and WorkspaceError if the folder was
 * created in an unsupported language.
 */
async function validateCompletion(
  problemSlug: string,
  workspaceRoot: string,
  language: SupportedLanguage,
): Promise<void> {
  const exists = await problemExists(workspaceRoot, problemSlug, language);
  if (!exists) {
    const problemDir = join(getWorkspaceStructure(workspaceRoot).problems, problemSlug);
    const folder = await readFolderLanguage(problemDir);
    if (folder.status === 'unsupported') {
      throw await unsupportedFolderError(problemDir, folder.value);
    }
    throw new ProblemError(
      `Problem '${problemSlug}' not found in workspace`,
      createErrorContext('validateCompletion', { slug: problemSlug, workspaceRoot }),
    );
  }
}

/**
 * Archives the problem (or marks it complete without moving files if noArchive).
 * Throws on archive failure. Logs outcome to stderr.
 */
async function markCompleted(
  ctx: Context,
  problemSlug: string,
  workspaceRoot: string,
  language: SupportedLanguage,
  noArchive: boolean,
): Promise<void> {
  const { logger, now } = ctx;
  if (!noArchive) {
    logger.info(`Archiving problem: ${problemSlug}`);
    const archiveResult = await archiveProblem({ workspaceRoot, slug: problemSlug, language, now });
    if (!archiveResult.success) {
      throw new Error(`Failed to archive problem: ${archiveResult.error}`);
    }
    logger.success(`Completed and archived: ${problemSlug}`);
    if (archiveResult.collisionHandled) {
      logger.info('Note: A previous completion exists. Archived with timestamp.');
    }
    logger.info(`Archived to: ${archiveResult.archivedTo}`);
  } else {
    logger.success(`Marked as completed: ${problemSlug}`);
    logger.info('Files kept in current workspace (--no-archive)');
  }
}

/**
 * Emits problem summary and next-challenge suggestions to stderr.
 * Never throws.
 */
async function emitCompletionSummary(ctx: Context, problemSlug: string): Promise<void> {
  const { logger } = ctx;

  try {
    const manager = createProblemManager(ctx);
    await manager.init();
    const problem = manager.getBySlug(problemSlug);

    if (problem) {
      logger.newline();
      logger.log(formatProblemSummary(problem));
      logger.newline();

      logger.info('Looking for next challenge...');
      const query: ProblemQuery = { difficulty: problem.difficulty, limit: 3 };
      const similarProblems = manager.list(query);

      if (similarProblems.problems.length > 0) {
        const suggestions = similarProblems.problems
          .filter((p) => p.slug !== problemSlug)
          .slice(0, 3);
        if (suggestions.length > 0) {
          for (const p of suggestions) {
            logger.info(`  - ${p.title} (${p.slug})`);
          }
          logger.info(`\nStart with: algo-trainer challenge ${suggestions[0].slug}`);
        }
      }
    }
  } catch {
    // Ignore errors in display/suggestion logic
  }
}

export async function completeCommand(args: Args, ctx: Context): Promise<CommandResult> {
  const { logger } = ctx;
  if (args.help) {
    showHelp(logger);
    return { success: true, exitCode: ExitCode.SUCCESS };
  }

  try {
    const options = extractCompleteOptions(args);
    const config = ctx.config.getConfig();
    const structure = await requireWorkspace(ctx);
    const language = options.language || config.language;
    if (!isSupportedLanguage(language)) {
      logger.error(`Invalid language: ${language}`);
      logger.info(`Valid languages: ${SUPPORTED_LANGUAGES.join(', ')}`);
      return { success: false, exitCode: ExitCode.USAGE_ERROR };
    }

    const problemSlug = await resolveTargetProblem(ctx, options, structure);
    await validateCompletion(problemSlug, structure.root, language);

    let notes = options.notes?.trim();
    if (!notes) {
      const prompted = await promptText(ctx.input, 'Add completion notes (optional):', {
        allowEmpty: true,
      });
      notes = prompted?.trim();
    }

    if (notes) {
      await appendNotes(join(structure.problems, problemSlug), notes, ctx.now);
      logger.info(`Notes added to ${WORKSPACE_RULES.files.notes}`);
    }
    await markCompleted(ctx, problemSlug, structure.root, language, options.noArchive);
    await emitCompletionSummary(ctx, problemSlug);

    return { success: true, exitCode: ExitCode.SUCCESS };
  } catch (error) {
    if (error instanceof WorkspaceError) {
      logger.error('Workspace error:', error.message);
      return { success: false, exitCode: ExitCode.WORKSPACE_ERROR };
    } else if (error instanceof ProblemError) {
      logger.error('Problem error:', error.message);
      return { success: false, exitCode: ExitCode.PROBLEM_ERROR };
    } else if (error instanceof CommandError) {
      logger.error('Command error:', error.message);
      return { success: false, exitCode: ExitCode.USAGE_ERROR };
    } else {
      logger.error('Unexpected error:', error instanceof Error ? error.message : String(error));
      return { success: false, exitCode: ExitCode.GENERAL_ERROR };
    }
  }
}
