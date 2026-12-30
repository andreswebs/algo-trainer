/**
 * Progress command handler
 *
 * Displays practice progress and statistics including:
 * - Total problems completed vs available
 * - Completion by difficulty (easy/medium/hard)
 * - Completion by category/tags
 * - Current problems in progress
 *
 * @module cli/commands/progress
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Args } from '@std/cli/parse-args';
import type { Context } from '../../context.ts';
import type { ProblemManager } from '../../problem/manager.ts';
import type { CommandResult, Difficulty } from '../../types/global.ts';
import { pathExists } from '../../utils/fs.ts';
import { type Logger, outputData } from '../../utils/output.ts';
import { getWorkspaceStructure, isWorkspaceInitialized } from '../../workspace/manager.ts';
import { ExitCode, getExitCodeForError } from '../exit-codes.ts';
import { showCommandHelp } from './help.ts';
import { requireProblemManager, resolveWorkspaceRoot } from './shared.ts';

function showHelp(logger: Logger): void {
  showCommandHelp(logger, {
    name: 'progress',
    description: 'View progress stats and completion',
    usage: ['algo-trainer progress [options]'],
    options: [
      { flags: '-d, --detailed', description: 'Show detailed breakdown' },
      { flags: '-c, --category', description: 'Group by category' },
      { flags: '--json', description: 'Output in JSON format' },
      { flags: '-h, --help', description: 'Show this help message' },
    ],
    examples: [
      {
        command: 'algo-trainer progress',
        description: 'Show overall progress summary',
      },
      {
        command: 'algo-trainer progress --detailed',
        description: 'Show detailed breakdown',
      },
      {
        command: 'algo-trainer progress --category',
        description: 'Group by category',
      },
      {
        command: 'algo-trainer progress --json',
        description: 'Output as JSON',
      },
    ],
  });
}

/**
 * Options extracted from command arguments
 */
interface ProgressOptions {
  detailed: boolean;
  byCategory: boolean;
  json: boolean;
}

/**
 * Statistics for a specific difficulty level
 */
interface DifficultyStats {
  difficulty: Difficulty;
  current: number;
  completed: number;
  total: number;
}

/**
 * Statistics for a specific category/tag
 */
interface CategoryStats {
  category: string;
  current: number;
  completed: number;
  total: number;
}

/**
 * Subset of problem metadata used for aggregation
 */
interface ProblemStatusMetadata {
  difficulty?: Difficulty;
  tags?: string[];
}

/**
 * Overall progress statistics
 */
interface ProgressStats {
  totalProblems: number;
  currentProblems: number;
  completedProblems: number;
  byDifficulty: DifficultyStats[];
  byCategory: CategoryStats[];
}

/**
 * Extract progress options from command arguments
 */
function extractProgressOptions(args: Args): ProgressOptions {
  return {
    detailed: !!args.detailed,
    byCategory: !!args.category,
    json: !!args.json,
  };
}

/**
 * Scan a directory for problem subdirectories
 */
async function scanProblemDirectory(dirPath: string): Promise<string[]> {
  const problems: string[] = [];

  try {
    for (const entry of await readdir(dirPath, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        // Check if it's a valid problem directory (has .problem.json)
        const metadataPath = join(dirPath, entry.name, '.problem.json');
        if (await pathExists(metadataPath)) {
          problems.push(entry.name);
        }
      }
    }
  } catch (error) {
    // Directory doesn't exist or can't be read, return empty array
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return [];
    }
    throw error;
  }

  return problems;
}

/**
 * Read problem metadata from .problem.json file
 */
async function readProblemMetadata(
  dirPath: string,
  slug: string,
): Promise<ProblemStatusMetadata & { slug?: string }> {
  try {
    const metadataPath = join(dirPath, slug, '.problem.json');
    const content = await readFile(metadataPath, 'utf8');
    const metadata = JSON.parse(content);
    return {
      slug: metadata.slug,
      difficulty: metadata.difficulty,
      tags: metadata.tags || [],
    };
  } catch {
    return {};
  }
}

/**
 * Count occurrences of each difficulty in a metadata list.
 */
function countByDifficulty(metadata: ProblemStatusMetadata[]): Map<Difficulty, number> {
  const counts = new Map<Difficulty, number>();
  for (const item of metadata) {
    if (item.difficulty !== undefined) {
      counts.set(item.difficulty, (counts.get(item.difficulty) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * Count occurrences of each tag in a metadata list.
 */
function countByTag(metadata: ProblemStatusMetadata[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of metadata) {
    for (const tag of item.tags ?? []) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return counts;
}

/**
 * Build the DifficultyStats array from pre-aggregated count maps.
 */
function buildDifficultyStats(
  currentCounts: Map<Difficulty, number>,
  completedCounts: Map<Difficulty, number>,
  totalCounts: Map<Difficulty, number>,
): DifficultyStats[] {
  return Array.from(totalCounts.keys()).map((difficulty) => ({
    difficulty,
    current: currentCounts.get(difficulty) ?? 0,
    completed: completedCounts.get(difficulty) ?? 0,
    total: totalCounts.get(difficulty) ?? 0,
  }));
}

/**
 * Build the CategoryStats array from pre-aggregated count maps, sorted by
 * completed descending then category name ascending.
 */
function buildCategoryStats(
  currentCounts: Map<string, number>,
  completedCounts: Map<string, number>,
  totalCounts: Map<string, number>,
): CategoryStats[] {
  const allCategories = new Set([
    ...currentCounts.keys(),
    ...completedCounts.keys(),
    ...totalCounts.keys(),
  ]);
  return Array.from(allCategories)
    .map((category) => ({
      category,
      current: currentCounts.get(category) ?? 0,
      completed: completedCounts.get(category) ?? 0,
      total: totalCounts.get(category) ?? 0,
    }))
    .sort((a, b) => b.completed - a.completed || a.category.localeCompare(b.category));
}

/**
 * Collect the difficulty and tags of each problem, from the problem database if it has the problem
 *
 * The slug comes from the metadata, because the folder of a problem that was solved again has a
 * timestamp in its name. A problem with more than one folder counts once.
 */
async function collectWorkspaceMetadata(
  folders: string[],
  dirPath: string,
  manager: ProblemManager,
): Promise<ProblemStatusMetadata[]> {
  const entries = await Promise.all(
    folders.map(async (folder): Promise<[string, ProblemStatusMetadata]> => {
      const metadata = await readProblemMetadata(dirPath, folder);
      const slug = metadata.slug ?? folder;
      return [slug, manager.getBySlug(slug) ?? metadata];
    }),
  );
  return [...new Map(entries).values()];
}

/**
 * Calculate progress statistics by scanning workspace
 */
async function calculateProgressStats(ctx: Context, workspaceRoot: string): Promise<ProgressStats> {
  const structure = getWorkspaceStructure(workspaceRoot);
  const manager = await requireProblemManager(ctx);

  const currentFolders = await scanProblemDirectory(structure.problems);
  const completedFolders = await scanProblemDirectory(structure.completed);

  const [currentMeta, completedMeta] = await Promise.all([
    collectWorkspaceMetadata(currentFolders, structure.problems, manager),
    collectWorkspaceMetadata(completedFolders, structure.completed, manager),
  ]);

  const queryResult = manager.list({});
  const allProblems = queryResult.problems;

  return {
    totalProblems: queryResult.total,
    currentProblems: currentMeta.length,
    completedProblems: completedMeta.length,
    byDifficulty: buildDifficultyStats(
      countByDifficulty(currentMeta),
      countByDifficulty(completedMeta),
      countByDifficulty(allProblems),
    ),
    byCategory: buildCategoryStats(
      countByTag(currentMeta),
      countByTag(completedMeta),
      countByTag(allProblems),
    ),
  };
}

/**
 * Display progress statistics as formatted tables
 */
function displayProgressTable(
  logger: Logger,
  stats: ProgressStats,
  options: ProgressOptions,
): void {
  logger.newline();
  logger.log('=== Progress Summary ===');
  logger.newline();

  // Overall stats
  const completionRate =
    stats.totalProblems > 0
      ? ((stats.completedProblems / stats.totalProblems) * 100).toFixed(1)
      : '0.0';

  logger.log(`Total Problems Available: ${stats.totalProblems}`);
  logger.log(`Problems Completed: ${stats.completedProblems}`);
  logger.log(`Problems In Progress: ${stats.currentProblems}`);
  logger.log(`Overall Completion: ${completionRate}%`);
  logger.newline();

  // By difficulty
  logger.log('=== By Difficulty ===');
  logger.newline();

  logger.table(stats.byDifficulty as unknown as Record<string, unknown>[], {
    columns: [
      { key: 'difficulty', label: 'Difficulty', width: 10, align: 'left' },
      { key: 'current', label: 'In Progress', width: 11, align: 'right' },
      { key: 'completed', label: 'Completed', width: 9, align: 'right' },
      { key: 'total', label: 'Total', width: 5, align: 'right' },
    ],
  });

  logger.newline();

  // By category (if requested or detailed)
  if (options.byCategory || options.detailed) {
    logger.log('=== By Category ===');
    logger.newline();

    // Filter to only show categories with activity
    const activeCategories = stats.byCategory.filter((cat) => cat.current > 0 || cat.completed > 0);

    if (activeCategories.length > 0) {
      // Limit to top 10 if not detailed
      const displayCategories = options.detailed ? activeCategories : activeCategories.slice(0, 10);

      logger.table(displayCategories as unknown as Record<string, unknown>[], {
        columns: [
          { key: 'category', label: 'Category', width: 18, align: 'left' },
          { key: 'current', label: 'In Progress', width: 11, align: 'right' },
          { key: 'completed', label: 'Completed', width: 9, align: 'right' },
          { key: 'total', label: 'Total', width: 5, align: 'right' },
        ],
      });

      if (!options.detailed && activeCategories.length > 10) {
        logger.newline();
        logger.log(`... and ${activeCategories.length - 10} more categories`);
        logger.log('Use --detailed to see all categories');
      }
    } else {
      logger.log('No problems attempted yet in any category.');
    }
    logger.newline();
  }
}

/**
 * Progress command implementation
 *
 * Shows progress statistics including total completion, breakdown by difficulty,
 * and optionally by category. Supports JSON output for scripting.
 */
export async function progressCommand(args: Args, ctx: Context): Promise<CommandResult> {
  const { logger } = ctx;
  // Handle help flag
  if (args.help) {
    showHelp(logger);
    return { success: true, exitCode: ExitCode.SUCCESS };
  }

  try {
    // Extract options
    const options = extractProgressOptions(args);

    const workspaceRoot = await resolveWorkspaceRoot(ctx);

    // Check if workspace is initialized
    if (!(await isWorkspaceInitialized(workspaceRoot))) {
      logger.error('Workspace not initialized. Run "algo-trainer init" first.');
      return {
        success: false,
        exitCode: ExitCode.WORKSPACE_ERROR,
      };
    }

    // Calculate statistics
    const stats = await calculateProgressStats(ctx, workspaceRoot);

    // Output results
    if (options.json) {
      // JSON output
      outputData(stats);
    } else {
      // Table output
      displayProgressTable(logger, stats, options);
    }

    return {
      success: true,
      exitCode: ExitCode.SUCCESS,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.error(`Error calculating progress: ${message}`);
    return {
      success: false,
      exitCode: getExitCodeForError(error),
    };
  }
}
