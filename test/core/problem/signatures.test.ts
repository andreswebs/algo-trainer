/**
 * Checks that every built-in problem declares the method that the learner has to implement,
 * that the generated solution calls it, and that the examples fit it.
 *
 * @module test/core/problem/signatures
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { ProblemManager } from '../../../src/core/mod.ts';
import { renderExtraTemplate, renderTemplate } from '../../../src/core/problem/templates.ts';
import { SUPPORTED_LANGUAGES } from '../../../src/types/global.ts';
import { now } from '../../../src/utils/clock.ts';
import { createTestContext } from '../../helpers/context.ts';
import { TEMPLATES_DIR } from '../../helpers/paths.ts';

const ctx = createTestContext();

const manager = new ProblemManager({ logger: ctx.logger, now: ctx.now, loadCustomProblems: false });
await manager.init();

/** Counts the parameters of a C++ method. */
function countParameters(signature: string): number {
  const parameters = signature.slice(signature.indexOf('(') + 1, signature.lastIndexOf(')'));
  // Commas inside template arguments do not separate parameters.
  const outer = parameters.replace(/<.*?>+/g, '').trim();
  return outer ? outer.split(',').length : 0;
}

for (const problem of manager.list().problems) {
  for (const language of SUPPORTED_LANGUAGES) {
    test(`${problem.slug} has a ${language} signature, and every template calls its method`, async () => {
      const signatures = [problem.signatures?.[language] ?? []].flat();
      ok(signatures.length > 0, 'no signature');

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
            templatesDir: TEMPLATES_DIR,
            now,
          },
          'solution',
        );
        for (const signature of signatures) {
          const method = signature.match(/(\w+)\s*\(/)?.[1];
          ok(method, `signature: ${signature}`);
          ok(solution.includes(`${signature} {`), `${style} does not declare ${method}`);
          const caller = solution.slice(solution.indexOf('int main('));
          ok(new RegExp(`\\b${method}\\b`).test(caller), `${style} does not call ${method}`);
        }
      }
    });
  }

  test(`${problem.slug} has examples that fit its C++ signature`, async () => {
    const signature = problem.signatures?.cpp ?? '';
    for (const { input, output } of problem.examples) {
      if (Array.isArray(signature)) {
        const { operations, arguments: calls } = input as {
          operations: string[];
          arguments: unknown[][];
        };
        deepStrictEqual((output as unknown[]).length, operations.length);
        deepStrictEqual(calls.length, operations.length);
        operations.forEach((name, index) => {
          const method = signature.find((declaration) =>
            new RegExp(`\\b${name}\\(`).test(declaration),
          );
          ok(method, `unknown method ${name}`);
          deepStrictEqual(calls[index].length, countParameters(method), method);
        });
      } else {
        const hidden = problem.harness === 'cyclic-list' ? 1 : 0;
        deepStrictEqual(Object.keys(input).length, countParameters(signature) + hidden);
      }
    }

    const context = {
      problem,
      config: {
        language: 'cpp',
        style: 'minimal',
        includeImports: true,
        includeTypes: true,
        includeExample: false,
      },
      templatesDir: TEMPLATES_DIR,
      now,
    } as const;
    for (const file of ['input.tpl', 'expected.tpl']) {
      ok((await renderExtraTemplate(context, file)).trim(), file);
    }
  });
}
