/**
 * Problem Manager
 *
 * Central entry point for problem management operations.
 * Finds, filters and picks problems, both built-in and custom. It does not write any.
 *
 * @module problem/manager
 */

import { createErrorContext, ProblemError } from '../error.ts';
import type {
  Difficulty,
  Problem,
  ProblemQuery,
  ProblemQueryResult,
  ProblemSortConfig,
} from '../types/global.ts';
import { seededIndex } from '../utils/seed.ts';
import { ProblemDatabase, type ProblemDatabaseOptions } from './database.ts';

/**
 * Problem Manager class
 */
export class ProblemManager {
  private db: ProblemDatabase | null = null;
  private options: ProblemDatabaseOptions;

  constructor(options: ProblemDatabaseOptions) {
    this.options = options;
  }

  /**
   * Initialize the manager by loading the database
   */
  async init(): Promise<void> {
    this.db = await ProblemDatabase.load(this.options);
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
