/**
 * Problem database builder and indexing
 *
 * Loads all problems from disk and builds indices for fast lookups and filtering.
 * Supports both built-in problems (data/problems) and custom user problems
 * (in XDG data home).
 *
 * @module problem/database
 */

import { getAllProblemSlugs, getProblemJson } from '../data/problems.generated.ts';
import { createErrorContext, ProblemError } from '../error.ts';
import type { Problem } from '../types/global.ts';
import { listDirectory, pathExists } from '../utils/fs.ts';
import type { Logger } from '../utils/output.ts';
import { parseProblemFromFile, parseProblemFromJson } from './parser.ts';

/**
 * Database loading options
 */
export interface ProblemDatabaseOptions {
  /**
   * Directory to read the built-in problems from, instead of the ones compiled into the program
   */
  builtInPath?: string;

  /**
   * Whether to load the custom user problems in `customPath`.
   * Default: true
   */
  loadCustomProblems?: boolean;

  /**
   * Directory of the custom user problems. Without it there are only built-in problems.
   */
  customPath?: string;

  /**
   * Behavior when a custom problem fails to parse.
   * - 'fail': Throw error (same as built-in)
   * - 'warn': Log warning and skip
   * - 'silent': Skip silently
   * Default: 'warn'
   */
  customProblemErrorBehavior?: 'fail' | 'warn' | 'silent';

  /** Receives the warnings about custom problems */
  logger: Logger;
}

/**
 * Index structures for fast lookups
 */
interface ProblemIndices {
  byId: Map<string, Problem>;
  bySlug: Map<string, Problem>;
}

/**
 * Tracks loaded problem IDs and slugs to detect duplicates
 */
interface DedupTracker {
  ids: Set<string>;
  slugs: Set<string>;
}

/**
 * Problem database with indexed access
 *
 * Looks problems up by ID and by slug. It does not change after creation.
 */
export class ProblemDatabase {
  private readonly problems: Problem[];
  private readonly indices: ProblemIndices;

  private constructor(problems: Problem[], indices: ProblemIndices) {
    this.problems = problems;
    this.indices = indices;
  }

  /**
   * Load problems and build database
   *
   * @param options - Database loading options
   * @returns A new ProblemDatabase instance
   * @throws ProblemError if built-in problems fail to load or duplicates are found
   */
  static async load(options: ProblemDatabaseOptions): Promise<ProblemDatabase> {
    const {
      builtInPath,
      loadCustomProblems = true,
      customPath,
      customProblemErrorBehavior = 'warn',
      logger,
    } = options;

    const tracker: DedupTracker = { ids: new Set(), slugs: new Set() };
    const problems: Problem[] = [];

    let builtIn: Problem[];
    if (builtInPath) {
      builtIn = await loadBuiltInFromDirectory(builtInPath, tracker);
    } else {
      builtIn = loadBuiltInFromGenerated(tracker);
    }
    problems.push(...builtIn);

    if (loadCustomProblems && customPath) {
      const custom = await loadCustomUserProblems(
        customPath,
        customProblemErrorBehavior,
        tracker,
        logger,
      );
      problems.push(...custom);
    }

    return new ProblemDatabase(problems, buildIndices(problems));
  }

  /**
   * Get all problems
   */
  getAll(): Problem[] {
    return [...this.problems];
  }

  /**
   * Get problem by ID
   *
   * @param id - Problem ID
   * @returns Problem or null if not found
   */
  getById(id: string): Problem | null {
    return this.indices.byId.get(id) ?? null;
  }

  /**
   * Get problem by slug
   *
   * @param slug - Problem slug
   * @returns Problem or null if not found
   */
  getBySlug(slug: string): Problem | null {
    return this.indices.bySlug.get(slug) ?? null;
  }
}

/**
 * Check a problem for duplicate ID/slug and register it in the tracker
 */
function trackProblem(problem: Problem, path: string, tracker: DedupTracker): void {
  if (tracker.ids.has(problem.id)) {
    throw new ProblemError(
      `Duplicate problem ID: '${problem.id}' in ${path}`,
      createErrorContext('loadProblemDatabase', {
        path,
        reason: 'duplicate_id',
        duplicateId: problem.id,
      }),
    );
  }
  if (tracker.slugs.has(problem.slug)) {
    throw new ProblemError(
      `Duplicate problem slug: '${problem.slug}' in ${path}`,
      createErrorContext('loadProblemDatabase', {
        path,
        reason: 'duplicate_slug',
        duplicateSlug: problem.slug,
      }),
    );
  }
  tracker.ids.add(problem.id);
  tracker.slugs.add(problem.slug);
}

/**
 * Parse and track a single built-in problem from a file path
 */
async function parseBuiltInProblem(filePath: string, tracker: DedupTracker): Promise<Problem> {
  try {
    const problem = await parseProblemFromFile(filePath);
    trackProblem(problem, filePath, tracker);
    return problem;
  } catch (error) {
    if (error instanceof ProblemError) throw error;
    throw new ProblemError(
      `Failed to load built-in problem: ${filePath}`,
      createErrorContext('loadProblemDatabase', {
        path: filePath,
        reason: 'parse_error',
        originalError: String(error),
      }),
    );
  }
}

/**
 * Load built-in problems from a file system directory (used in tests)
 */
async function loadBuiltInFromDirectory(
  dirPath: string,
  tracker: DedupTracker,
): Promise<Problem[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }
  const filePaths = await discoverProblemFiles(dirPath);
  const problems: Problem[] = [];
  for (const filePath of filePaths) {
    problems.push(await parseBuiltInProblem(filePath, tracker));
  }
  return problems;
}

/**
 * Parse and track a single problem from the generated module
 */
function parseGeneratedProblem(jsonData: string, slug: string, tracker: DedupTracker): Problem {
  const path = `${slug}.json`;
  try {
    const problem = parseProblemFromJson(jsonData, path);
    trackProblem(problem, path, tracker);
    return problem;
  } catch (error) {
    if (error instanceof ProblemError) throw error;
    throw new ProblemError(
      `Failed to load built-in problem: ${path}`,
      createErrorContext('loadProblemDatabase', {
        path,
        reason: 'parse_error',
        originalError: String(error),
      }),
    );
  }
}

/**
 * Load built-in problems from the generated TypeScript module (production default)
 */
function loadBuiltInFromGenerated(tracker: DedupTracker): Problem[] {
  const problems: Problem[] = [];
  for (const slug of getAllProblemSlugs()) {
    const jsonData = getProblemJson(slug);
    if (!jsonData) continue;
    problems.push(parseGeneratedProblem(jsonData, slug, tracker));
  }
  return problems;
}

/**
 * Parse and track a single custom user problem, applying error behavior policy
 */
async function parseCustomProblem(
  filePath: string,
  behavior: 'fail' | 'warn' | 'silent',
  tracker: DedupTracker,
  logger: Logger,
): Promise<Problem | null> {
  try {
    const problem = await parseProblemFromFile(filePath);
    trackProblem(problem, filePath, tracker);
    return problem;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    if (behavior === 'fail') {
      throw new ProblemError(
        `Failed to load custom problem: ${filePath}`,
        createErrorContext('loadProblemDatabase', {
          path: filePath,
          reason: 'parse_error',
          originalError: errorMsg,
        }),
      );
    }
    if (behavior === 'warn') {
      logger.warn(`Skipping invalid custom problem: ${filePath} - ${errorMsg}`);
    }
    return null;
  }
}

/**
 * Load custom user problems from a directory, applying error behavior policy
 */
async function loadCustomUserProblems(
  dirPath: string,
  behavior: 'fail' | 'warn' | 'silent',
  tracker: DedupTracker,
  logger: Logger,
): Promise<Problem[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }
  const filePaths = await discoverProblemFiles(dirPath);
  const problems: Problem[] = [];
  for (const filePath of filePaths) {
    const problem = await parseCustomProblem(filePath, behavior, tracker, logger);
    if (problem) {
      problems.push(problem);
    }
  }
  return problems;
}

/**
 * Scan a directory for problem JSON files, returning sorted absolute paths
 */
async function discoverProblemFiles(dirPath: string): Promise<string[]> {
  const entries = await listDirectory(dirPath, { recursive: false });
  return entries
    .filter((entry) => !entry.isDirectory && entry.name.endsWith('.json'))
    .map((entry) => entry.path)
    .sort();
}

/**
 * Build all indices from a list of problems
 */
function buildIndices(problems: Problem[]): ProblemIndices {
  const byId = new Map<string, Problem>();
  const bySlug = new Map<string, Problem>();

  for (const problem of problems) {
    byId.set(problem.id, problem);
    bySlug.set(problem.slug, problem);
  }

  return { byId, bySlug };
}
