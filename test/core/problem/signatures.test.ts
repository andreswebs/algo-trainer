/**
 * Checks that every built-in problem declares the method that the learner has to implement.
 *
 * @module test/core/problem/signatures
 */

import { test } from 'bun:test';
import { ok } from 'node:assert/strict';
import { ProblemManager } from '../../../src/core/mod.ts';
import { slugToFunctionName } from '../../../src/core/problem/templates.ts';
import { SUPPORTED_LANGUAGES } from '../../../src/types/global.ts';

const manager = new ProblemManager({ loadCustomProblems: false });
await manager.init();

for (const { slug, signatures } of manager.list().problems) {
  for (const language of SUPPORTED_LANGUAGES) {
    test(`${slug} has a ${language} signature for ${slugToFunctionName(slug)}`, () => {
      const signature = signatures?.[language];
      ok(signature?.includes(`${slugToFunctionName(slug)}(`), `signature: ${signature}`);
    });
  }
}
