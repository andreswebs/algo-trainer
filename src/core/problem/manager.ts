/**
 * Problem Manager
 *
 * Central entry point for problem management operations.
 * Handles reading, searching, and managing problems (both built-in and custom).
 * Provides both read-only operations (querying, filtering, searching) and
 * write operations (adding, updating, removing custom problems).
 *
 * @module core/problem/manager
 */

import { rename } from 'node:fs/promises';
import { join } from 'node:path';
import type {
  Difficulty,
  Problem,
  ProblemQuery,
  ProblemQueryResult,
  ProblemSortConfig,
} from '../../types/global.ts';
import type { Clock } from '../../utils/clock.ts';
import { createErrorContext, ProblemError } from '../../utils/errors.ts';
import { pathExists, remove as removeFile, writeTextFile } from '../../utils/fs.ts';
import { seededIndex } from '../../utils/seed.ts';
import { validateProblem } from '../../utils/validation.ts';
import { ProblemDatabase, type ProblemDatabaseOptions } from './database.ts';

export interface ProblemManagerOptions extends ProblemDatabaseOptions {
  /** Gives the creation and update times of custom problems */
  now: Clock;
}

/**
 * Problem Manager class
 */
export class ProblemManager {
  private db: ProblemDatabase | null = null;
  private options: ProblemManagerOptions;

  constructor(options: ProblemManagerOptions) {
    this.options = options;
  }

  /**
   * Initialize the manager by loading the database
   */
  async init(): Promise<void> {
    this.db = await ProblemDatabase.load(this.options);
  }

  /**
   * Ensure the database is initialized
   */
  private ensureInitialized(): void {
    this.requireDb();
  }

  private requireCustomPath(): string {
    if (!this.options.customPath) {
      throw new ProblemError(
        'No directory for custom problems is set',
        createErrorContext('requireCustomPath'),
      );
    }
    return this.options.customPath;
  }

  private requireDb(): ProblemDatabase {
    if (!this.db) {
      throw new ProblemError(
        'ProblemManager not initialized',
        createErrorContext('ProblemManager', { reason: 'not_initialized' }),
      );
    }
    return this.db;
  }

  /**
   * Get a problem by ID
   */
  getById(id: string): Problem | null {
    return this.requireDb().getById(id);
  }

  /**
   * Get a problem by slug
   */
  getBySlug(slug: string): Problem | null {
    return this.requireDb().getBySlug(slug);
  }

  /**
   * List problems matching a query
   */
  list(query: ProblemQuery = {}): ProblemQueryResult {
    let problems = this.requireDb().getAll();

    // 1. Filter by difficulty
    if (query.difficulty) {
      const difficulties = Array.isArray(query.difficulty) ? query.difficulty : [query.difficulty];

      if (difficulties.length > 0) {
        problems = problems.filter((p) => difficulties.includes(p.difficulty));
      }
    }

    // 2. Filter by tags
    if (query.tags && query.tags.length > 0) {
      const searchTags = query.tags.map((t) => t.toLowerCase());
      const mode = query.tagMatchMode || 'any';

      problems = problems.filter((p) => {
        const problemTags = p.tags.map((t) => t.toLowerCase());
        if (mode === 'all') {
          return searchTags.every((t) => problemTags.includes(t));
        } else {
          return searchTags.some((t) => problemTags.includes(t));
        }
      });
    }

    // 3. Filter by companies
    if (query.companies && query.companies.length > 0) {
      const searchCompanies = query.companies.map((c) => c.toLowerCase());
      const mode = query.companyMatchMode || 'any';

      problems = problems.filter((p) => {
        if (!p.companies) return false;
        const problemCompanies = p.companies.map((c) => c.toLowerCase());
        if (mode === 'all') {
          return searchCompanies.every((c) => problemCompanies.includes(c));
        } else {
          return searchCompanies.some((c) => problemCompanies.includes(c));
        }
      });
    }

    // 4. Filter by text (search)
    if (query.text) {
      const searchText = query.text.toLowerCase();
      problems = problems.filter((p) => {
        return (
          p.title.toLowerCase().includes(searchText) ||
          p.description.toLowerCase().includes(searchText) ||
          p.tags.some((t) => t.toLowerCase().includes(searchText))
        );
      });
    }

    // 5. Sort
    const sortConfig = query.sort || { field: 'title', direction: 'asc' };
    problems.sort((a, b) => this.compareProblems(a, b, sortConfig));

    // 6. Pagination
    const total = problems.length;
    const offset = query.offset || 0;
    const limit = query.limit || total; // Default to all if not specified

    const paginatedProblems = problems.slice(offset, offset + limit);

    return {
      problems: paginatedProblems,
      total,
      hasMore: offset + limit < total,
      query,
    };
  }

  /**
   * Search problems by text (shorthand for list with text query)
   */
  search(text: string): Problem[] {
    return this.list({ text }).problems;
  }

  /**
   * Get a random problem matching criteria. With a seed, the pick depends only on the seed and
   * on the matching problems, in the order `list` returns them.
   */
  getRandom(
    query: Omit<ProblemQuery, 'limit' | 'offset' | 'sort'> = {},
    seed?: bigint,
  ): Problem | null {
    // Get all matching problems without pagination
    const result = this.list({ ...query, offset: 0 });
    if (result.problems.length === 0) {
      return null;
    }
    const randomIndex =
      seed === undefined
        ? Math.floor(Math.random() * result.problems.length)
        : seededIndex(seed, result.problems.length);
    return result.problems[randomIndex];
  }

  /**
   * Add a new custom problem
   */
  async add(problem: Problem): Promise<void> {
    this.ensureInitialized();

    // 1. Validate
    const validation = validateProblem(problem);
    if (!validation.valid) {
      throw new ProblemError(
        `Invalid problem data: ${validation.errors.join('; ')}`,
        createErrorContext('addProblem', { errors: validation.errors }),
      );
    }

    // 2. Check for uniqueness
    if (this.requireDb().hasId(problem.id)) {
      throw new ProblemError(
        `Problem with ID '${problem.id}' already exists`,
        createErrorContext('addProblem', { id: problem.id, reason: 'duplicate_id' }),
      );
    }
    if (this.requireDb().hasSlug(problem.slug)) {
      throw new ProblemError(
        `Problem with slug '${problem.slug}' already exists`,
        createErrorContext('addProblem', { slug: problem.slug, reason: 'duplicate_slug' }),
      );
    }

    // 3. Prepare data
    const newProblem = { ...problem };
    if (!newProblem.createdAt) {
      newProblem.createdAt = this.options.now();
    }
    newProblem.updatedAt = this.options.now();

    // 4. Write to file
    const customPath = this.requireCustomPath();
    const filePath = join(customPath, `${newProblem.slug}.json`);

    // Ensure we don't overwrite an existing file (redundant with db check, but safe)
    if (await pathExists(filePath)) {
      throw new ProblemError(
        `File already exists at ${filePath}`,
        createErrorContext('addProblem', { path: filePath, reason: 'file_exists' }),
      );
    }

    await this.writeProblemFile(filePath, newProblem);

    // 5. Reload database to ensure consistency between in-memory data and file system
    // Note: For adding multiple problems, use addMany() to avoid multiple reloads
    await this.init();
  }

  /**
   * Add multiple custom problems in a single batch operation.
   *
   * This performs validation and uniqueness checks for all problems first,
   * writes all problem files, and then reloads the database once at the end.
   * This is more efficient than calling add() multiple times when adding
   * multiple problems.
   */
  async addMany(problems: Problem[]): Promise<void> {
    this.ensureInitialized();

    if (problems.length === 0) {
      return;
    }

    // Track IDs and slugs within this batch to prevent collisions
    const batchIds = new Set<string>();
    const batchSlugs = new Set<string>();

    const customPath = this.requireCustomPath();

    // First pass: validate and check for uniqueness and file existence
    const preparedProblems: Array<{ problem: Problem; filePath: string }> = [];

    for (const problem of problems) {
      const validation = validateProblem(problem);
      if (!validation.valid) {
        throw new ProblemError(
          `Invalid problem data: ${validation.errors.join('; ')}`,
          createErrorContext('addProblemBatch', { errors: validation.errors }),
        );
      }

      // Check uniqueness against existing DB
      if (this.requireDb().hasId(problem.id)) {
        throw new ProblemError(
          `Problem with ID '${problem.id}' already exists`,
          createErrorContext('addProblemBatch', { id: problem.id, reason: 'duplicate_id' }),
        );
      }
      if (this.requireDb().hasSlug(problem.slug)) {
        throw new ProblemError(
          `Problem with slug '${problem.slug}' already exists`,
          createErrorContext('addProblemBatch', { slug: problem.slug, reason: 'duplicate_slug' }),
        );
      }

      // Check uniqueness within the batch
      if (batchIds.has(problem.id)) {
        throw new ProblemError(
          `Duplicate problem ID '${problem.id}' in batch`,
          createErrorContext('addProblemBatch', {
            id: problem.id,
            reason: 'duplicate_id_in_batch',
          }),
        );
      }
      if (batchSlugs.has(problem.slug)) {
        throw new ProblemError(
          `Duplicate problem slug '${problem.slug}' in batch`,
          createErrorContext('addProblemBatch', {
            slug: problem.slug,
            reason: 'duplicate_slug_in_batch',
          }),
        );
      }

      batchIds.add(problem.id);
      batchSlugs.add(problem.slug);

      const newProblem = { ...problem };
      if (!newProblem.createdAt) {
        newProblem.createdAt = this.options.now();
      }
      newProblem.updatedAt = this.options.now();

      const filePath = join(customPath, `${newProblem.slug}.json`);

      if (await pathExists(filePath)) {
        throw new ProblemError(
          `File already exists at ${filePath}`,
          createErrorContext('addProblemBatch', { path: filePath, reason: 'file_exists' }),
        );
      }

      preparedProblems.push({ problem: newProblem, filePath });
    }

    // Second pass: write all files
    for (const { problem, filePath } of preparedProblems) {
      await this.writeProblemFile(filePath, problem);
    }

    // Reload database once after all additions
    await this.init();
  }

  /**
   * Update an existing custom problem
   */
  async update(idOrSlug: string, updates: Partial<Problem>): Promise<void> {
    this.ensureInitialized();

    // 1. Find existing
    const existing = this.requireDb().getById(idOrSlug) || this.requireDb().getBySlug(idOrSlug);
    if (!existing) {
      throw new ProblemError(
        `Problem not found: ${idOrSlug}`,
        createErrorContext('updateProblem', { idOrSlug, reason: 'not_found' }),
      );
    }

    // 2. Check if custom (cannot update built-ins)
    // We determine this by checking the file location or relying on DB metadata if we had it.
    // Since we don't store source path in Problem, we can re-derive it or assume
    // based on whether it exists in custom path.
    const customPath = this.requireCustomPath();
    const expectedOldPath = join(customPath, `${existing.slug}.json`);

    if (!(await pathExists(expectedOldPath))) {
      throw new ProblemError(
        `Cannot update built-in problem: ${existing.slug}`,
        createErrorContext('updateProblem', { slug: existing.slug, reason: 'readonly_builtin' }),
      );
    }

    // 3. Merge updates
    const updatedProblem = {
      ...existing,
      ...updates,
      updatedAt: this.options.now(),
    };

    // 4. Validate
    const validation = validateProblem(updatedProblem);
    if (!validation.valid) {
      throw new ProblemError(
        `Invalid problem data after update: ${validation.errors.join('; ')}`,
        createErrorContext('updateProblem', { errors: validation.errors }),
      );
    }

    // 5. Check ID uniqueness if changed
    if (updatedProblem.id !== existing.id && this.requireDb().hasId(updatedProblem.id)) {
      throw new ProblemError(
        `New ID '${updatedProblem.id}' is already in use`,
        createErrorContext('updateProblem', { id: updatedProblem.id, reason: 'duplicate_id' }),
      );
    }

    // 6. Check Slug uniqueness if changed
    const slugChanged = updatedProblem.slug !== existing.slug;
    if (slugChanged && this.requireDb().hasSlug(updatedProblem.slug)) {
      throw new ProblemError(
        `New slug '${updatedProblem.slug}' is already in use`,
        createErrorContext('updateProblem', {
          slug: updatedProblem.slug,
          reason: 'duplicate_slug',
        }),
      );
    }

    // 7. Write new file
    const newPath = join(customPath, `${updatedProblem.slug}.json`);

    // If slug changed, we are writing to a new file. Check existence just in case.
    if (slugChanged && (await pathExists(newPath))) {
      // Should be caught by hasSlug check, but file system might be out of sync
      throw new ProblemError(
        `File already exists: ${newPath}`,
        createErrorContext('updateProblem', { path: newPath, reason: 'file_exists' }),
      );
    }

    await this.writeProblemFile(newPath, updatedProblem);

    // 8. Remove old file if slug changed
    if (slugChanged) {
      await removeFile(expectedOldPath);
    }

    // 9. Reload database to ensure consistency between in-memory data and file system
    await this.init();
  }

  /**
   * Remove a custom problem
   */
  async remove(idOrSlug: string): Promise<void> {
    this.ensureInitialized();

    const problem = this.requireDb().getById(idOrSlug) || this.requireDb().getBySlug(idOrSlug);
    if (!problem) {
      throw new ProblemError(
        `Problem not found: ${idOrSlug}`,
        createErrorContext('removeProblem', { idOrSlug, reason: 'not_found' }),
      );
    }

    const customPath = this.requireCustomPath();
    const filePath = join(customPath, `${problem.slug}.json`);

    if (!(await pathExists(filePath))) {
      throw new ProblemError(
        `Cannot remove built-in problem: ${problem.slug}`,
        createErrorContext('removeProblem', { slug: problem.slug, reason: 'readonly_builtin' }),
      );
    }

    await removeFile(filePath);
    // Reload database to ensure consistency between in-memory data and file system
    await this.init();
  }

  /**
   * Helper to write problem to file safely
   *
   * Note: JSON.stringify automatically converts Date objects (createdAt, updatedAt)
   * to ISO 8601 strings, which are properly validated by parseProblemFromJson when
   * the file is read back.
   */
  private async writeProblemFile(path: string, problem: Problem): Promise<void> {
    const tempPath = `${path}.tmp`;
    const content = JSON.stringify(problem, null, 2);

    try {
      await writeTextFile(tempPath, content, { ensureParents: true, overwrite: true });
      await rename(tempPath, path);
    } catch (error) {
      // Clean up temp file if write or rename fails
      try {
        if (await pathExists(tempPath)) {
          await removeFile(tempPath);
        }
      } catch (cleanupError) {
        // Log cleanup failure for debugging, but do not mask the original error
        try {
          this.options.logger.warn(
            `Failed to clean up temporary problem file: ${tempPath} - ${String(cleanupError)}`,
          );
        } catch {
          // If logging fails, swallow to avoid interfering with the original error
        }
      }

      throw new ProblemError(
        `Failed to write problem file: ${path}`,
        createErrorContext('writeProblemFile', { path, error: String(error) }),
      );
    }
  }

  /**
   * Compare two problems for sorting
   */
  private compareProblems(a: Problem, b: Problem, config: ProblemSortConfig): number {
    const { field, direction } = config;
    const modifier = direction === 'desc' ? -1 : 1;

    let valueA: string | number | Date | undefined;
    let valueB: string | number | Date | undefined;

    switch (field) {
      case 'title':
        valueA = a.title.toLowerCase();
        valueB = b.title.toLowerCase();
        break;
      case 'difficulty': {
        const difficultyRank: Record<Difficulty, number> = {
          easy: 1,
          medium: 2,
          hard: 3,
        };
        valueA = difficultyRank[a.difficulty];
        valueB = difficultyRank[b.difficulty];
        break;
      }
      case 'createdAt':
        valueA = a.createdAt;
        valueB = b.createdAt;
        break;
      case 'updatedAt':
        valueA = a.updatedAt;
        valueB = b.updatedAt;
        break;
    }

    if (valueA === valueB) return 0;
    if (valueA === undefined) return 1; // undefined last
    if (valueB === undefined) return -1;

    return (valueA < valueB ? -1 : 1) * modifier;
  }
}
