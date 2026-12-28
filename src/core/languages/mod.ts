/**
 * Registry of practice languages.
 *
 * Modules that need only language names use `SUPPORTED_LANGUAGES` from
 * `types/global.ts` instead, so that they do not load the runners.
 *
 * @module core/languages
 */

import type { SupportedLanguage } from '../../types/global.ts';
import { cpp } from './cpp.ts';
import { go, java, javascript, python, rust, typescript } from './legacy.ts';
import type { LanguageDefinition } from './types.ts';

export const LANGUAGES: Record<SupportedLanguage, LanguageDefinition> = {
  typescript,
  javascript,
  python,
  java,
  cpp,
  rust,
  go,
};
