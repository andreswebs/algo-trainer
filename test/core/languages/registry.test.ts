/**
 * Checks that every registered language can scaffold a problem.
 *
 * @module test/core/languages/registry
 */

import { describe, it } from 'bun:test';
import { ok } from 'node:assert/strict';
import { LANGUAGES } from '../../../src/core/languages/mod.ts';
import {
  resolveSharedTemplatePath,
  resolveTemplatePath,
} from '../../../src/core/problem/templates.ts';
import { SUPPORTED_LANGUAGES } from '../../../src/types/global.ts';
import { pathExists } from '../../../src/utils/fs.ts';
import { TEMPLATES_DIR } from '../../helpers/paths.ts';

for (const language of SUPPORTED_LANGUAGES) {
  describe(`language registry - ${language}`, () => {
    for (const style of ['minimal', 'documented', 'comprehensive'] as const) {
      it(`has solution and readme templates in the ${style} style`, async () => {
        await resolveTemplatePath(TEMPLATES_DIR, language, style, 'solution');
        await resolveTemplatePath(TEMPLATES_DIR, language, style, 'readme');
      });
    }

    it('has every extra and shared file', async () => {
      const { extraFiles, sharedFiles } = LANGUAGES[language];
      for (const { source } of [...extraFiles, ...sharedFiles]) {
        ok(
          await pathExists(resolveSharedTemplatePath(TEMPLATES_DIR, language, source)),
          `missing ${source}`,
        );
      }
    });

    it('scaffolds the input and expected output that `run` reads', () => {
      const outputs = LANGUAGES[language].extraFiles.map((file) => file.output);
      ok(outputs.includes('input.txt'));
      ok(outputs.includes('expected.txt'));
    });
  });
}
