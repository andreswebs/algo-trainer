#!/usr/bin/env bun
/**
 * Generate the golden files: the problem directory of every bundled problem, in every template
 * style. test/golden.test.ts compares them with what the code generates.
 *
 * Usage:
 *   bun run generate-golden
 */

import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { getTemplatesDir } from '../src/config/paths.ts';
import { ProblemManager } from '../src/core/problem/manager.ts';
import { generateProblemFiles } from '../src/core/workspace/generation.ts';
import { writeTextFile } from '../src/utils/fs.ts';
import { logger } from '../src/utils/output.ts';

export const GOLDEN_DIR = join(import.meta.dir, '..', 'test', 'golden');

/** The same for every problem, so it is not kept with the golden files. */
export const HARNESS_HEADER = 'leetcode.hpp';

const STYLES = ['minimal', 'documented', 'comprehensive'] as const;

/** 2026-01-01T00:00:00Z */
const GENERATION_TIME = '1767225600';

/**
 * Read all the files under a directory
 *
 * @returns File contents by path relative to the directory
 */
export async function readTree(root: string): Promise<Map<string, string>> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  return new Map(
    await Promise.all(
      files.map(async (file) => [relative(root, file), await readFile(file, 'utf8')] as const),
    ),
  );
}

/**
 * Generate the directories of all bundled problems in a temporary workspace for each style
 *
 * @returns File contents by `<style>/<slug>/<file>`, the harness header included
 */
export async function generateProblemDirectories(): Promise<Map<string, string>> {
  const manager = new ProblemManager({ loadCustomProblems: false });
  await manager.init();
  const { problems } = manager.list();

  const root = await mkdtemp(join(tmpdir(), 'algo-trainer-golden-'));
  const previousTime = process.env.SOURCE_DATE_EPOCH;
  process.env.SOURCE_DATE_EPOCH = GENERATION_TIME;
  try {
    const files = new Map<string, string>();
    for (const templateStyle of STYLES) {
      const workspaceRoot = join(root, templateStyle);
      for (const problem of problems) {
        await generateProblemFiles({
          problem,
          workspaceRoot,
          language: 'cpp',
          templateStyle,
          templatesDir: getTemplatesDir(),
        });
      }
      for (const [file, content] of await readTree(join(workspaceRoot, 'problems'))) {
        files.set(join(templateStyle, file), content);
      }
    }
    return files;
  } finally {
    if (previousTime === undefined) {
      delete process.env.SOURCE_DATE_EPOCH;
    } else {
      process.env.SOURCE_DATE_EPOCH = previousTime;
    }
    await rm(root, { recursive: true, force: true });
  }
}

async function main(): Promise<void> {
  const files = await generateProblemDirectories();
  await rm(GOLDEN_DIR, { recursive: true, force: true });
  let count = 0;
  for (const [file, content] of files) {
    if (!file.endsWith(`/${HARNESS_HEADER}`)) {
      await writeTextFile(join(GOLDEN_DIR, file), content, { ensureParents: true });
      count++;
    }
  }
  logger.success(`Generated ${count} golden files`);
}

if (import.meta.main) {
  main().catch((error) => {
    logger.error('Failed to generate the golden files', String(error));
    process.exit(1);
  });
}
