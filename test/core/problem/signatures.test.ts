/**
 * Checks that every built-in problem declares the method that the learner has to implement,
 * and that the generated solution calls it.
 *
 * @module test/core/problem/signatures
 */

import { test } from 'bun:test';
import { ok } from 'node:assert/strict';
import { ProblemManager } from '../../../src/core/mod.ts';
import { renderTemplate } from '../../../src/core/problem/templates.ts';
import { SUPPORTED_LANGUAGES } from '../../../src/types/global.ts';

const manager = new ProblemManager({ loadCustomProblems: false });
await manager.init();

for (const problem of manager.list().problems) {
  for (const language of SUPPORTED_LANGUAGES) {
    test(`${problem.slug} has a ${language} signature, and every template calls its method`, async () => {
      const signature = problem.signatures?.[language];
      const method = signature?.match(/(\w+)\s*\(/)?.[1];
      ok(signature && method, `signature: ${signature}`);

      for (const style of ['minimal', 'documented', 'comprehensive'] as const) {
        const solution = await renderTemplate(
          {
            problem,
            config: {
              language,
              style,
              includeImports: true,
              includeTypes: true,
              includeExample: false,
            },
          },
          'solution',
        );
        const caller: string = solution.replace(signature, '');
        ok(new RegExp(`\\b${method}\\b`).test(caller), `${style} does not call ${method}`);
      }
    });
  }
}
