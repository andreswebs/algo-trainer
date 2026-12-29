import { it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import {
  extractChallengeOptions,
  resolveChallengeLanguage,
} from '../../../src/cli/commands/challenge.ts';
import type { SupportedLanguage } from '../../../src/types/global.ts';
import { createTestContext } from '../../helpers/context.ts';

// With one supported language, no run of the program shows which source was used.
it('challenge prefers the language of the flag to the configured one', () => {
  const options = extractChallengeOptions({ _: ['challenge'], language: 'cpp' });
  const language = resolveChallengeLanguage(
    createTestContext().logger,
    options,
    'cobol' as SupportedLanguage,
  );
  deepStrictEqual(language, 'cpp');
});
