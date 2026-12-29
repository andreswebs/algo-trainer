/**
 * Tests for environment variable configuration support
 *
 * @module test/config/env
 */

import { describe, it } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { ENV_VARS, getEnvVarDocumentation, loadEnvConfig } from '../../src/config/env.ts';
import { SUPPORTED_LANGUAGES } from '../../src/types/global.ts';
import { createTestContext } from '../helpers/context.ts';

const ctx = createTestContext();

describe('Environment Variable Configuration', () => {
  // Helper to set env vars and clean up. Clears ALL known AT_* vars on entry
  // so pre-existing shell exports don't leak into tests that expect defaults.
  const withEnv = async (
    vars: Record<string, string>,
    fn: () => void | Promise<void>,
  ): Promise<void> => {
    const managedKeys = new Set<string>([...Object.values(ENV_VARS), ...Object.keys(vars)]);
    const original: Record<string, string | undefined> = {};

    for (const key of managedKeys) {
      original[key] = process.env[key];
      delete process.env[key];
    }
    for (const [key, value] of Object.entries(vars)) {
      process.env[key] = value;
    }

    try {
      await fn();
    } finally {
      for (const key of managedKeys) {
        const originalValue = original[key];
        if (originalValue === undefined) {
          delete process.env[key];
        } else {
          process.env[key] = originalValue;
        }
      }
    }
  };

  describe('loadEnvConfig', () => {
    it('should return empty config when no env vars are set', async () => {
      await withEnv({}, () => {
        const config = loadEnvConfig(ctx.logger);
        deepStrictEqual(config, {});
      });
    });

    it('should load workspace from AT_WORKSPACE', async () => {
      await withEnv({ [ENV_VARS.WORKSPACE]: '/home/user/workspace' }, () => {
        const config = loadEnvConfig(ctx.logger);
        deepStrictEqual(config.workspace, '/home/user/workspace');
      });
    });

    it('should trim workspace path', async () => {
      await withEnv({ [ENV_VARS.WORKSPACE]: '  /home/user/workspace  ' }, () => {
        const config = loadEnvConfig(ctx.logger);
        deepStrictEqual(config.workspace, '/home/user/workspace');
      });
    });

    it('should load language from AT_LANGUAGE', async () => {
      await withEnv({ [ENV_VARS.LANGUAGE]: 'cpp' }, () => {
        const config = loadEnvConfig(ctx.logger);
        deepStrictEqual(config.language, 'cpp');
      });
    });

    it('should validate language and ignore invalid values', async () => {
      await withEnv({ [ENV_VARS.LANGUAGE]: 'invalid-language' }, () => {
        const config = loadEnvConfig(ctx.logger);
        deepStrictEqual(config.language, undefined);
      });
    });

    it('should load all supported languages', async () => {
      for (const lang of SUPPORTED_LANGUAGES) {
        await withEnv({ [ENV_VARS.LANGUAGE]: lang }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.language, lang);
        });
      }
    });

    it('should load template style from AT_TEMPLATE_STYLE', async () => {
      await withEnv({ [ENV_VARS.TEMPLATE_STYLE]: 'minimal' }, () => {
        const config = loadEnvConfig(ctx.logger);
        deepStrictEqual(config.preferences?.templateStyle, 'minimal');
      });
    });

    it('should validate template style and ignore invalid values', async () => {
      await withEnv({ [ENV_VARS.TEMPLATE_STYLE]: 'invalid-style' }, () => {
        const config = loadEnvConfig(ctx.logger);
        deepStrictEqual(config.preferences?.templateStyle, undefined);
      });
    });

    it('should load all supported template styles', async () => {
      const styles = ['minimal', 'documented', 'comprehensive'];

      for (const style of styles) {
        await withEnv({ [ENV_VARS.TEMPLATE_STYLE]: style }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.templateStyle, style);
        });
      }
    });

    describe('Boolean flags', () => {
      it('should parse AT_VERBOSE as boolean', async () => {
        await withEnv({ [ENV_VARS.VERBOSE]: '1' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, 'verbose');
        });

        await withEnv({ [ENV_VARS.VERBOSE]: 'true' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, 'verbose');
        });

        await withEnv({ [ENV_VARS.VERBOSE]: 'yes' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, 'verbose');
        });

        await withEnv({ [ENV_VARS.VERBOSE]: 'on' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, 'verbose');
        });
      });

      it('should parse AT_QUIET as boolean', async () => {
        await withEnv({ [ENV_VARS.QUIET]: '1' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, 'quiet');
        });

        await withEnv({ [ENV_VARS.QUIET]: 'false' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, 'normal');
        });
      });

      it('should parse AT_NO_COLOR as boolean', async () => {
        await withEnv({ [ENV_VARS.NO_COLOR]: '1' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.useColors, false);
        });

        await withEnv({ [ENV_VARS.NO_COLOR]: '0' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.useColors, true);
        });
      });

      it('should parse AT_NO_EMOJI as boolean', async () => {
        await withEnv({ [ENV_VARS.NO_EMOJI]: 'true' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.useEmoji, false);
        });

        await withEnv({ [ENV_VARS.NO_EMOJI]: 'false' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.useEmoji, true);
        });
      });

      it('should be case-insensitive for boolean values', async () => {
        await withEnv({ [ENV_VARS.VERBOSE]: 'TRUE' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, 'verbose');
        });

        await withEnv({ [ENV_VARS.NO_COLOR]: 'YES' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.useColors, false);
        });
      });
    });

    describe('Multiple environment variables', () => {
      it('should load multiple env vars together', async () => {
        await withEnv(
          {
            [ENV_VARS.WORKSPACE]: '/home/workspace',
            [ENV_VARS.LANGUAGE]: 'cpp',
            [ENV_VARS.TEMPLATE_STYLE]: 'documented',
            [ENV_VARS.VERBOSE]: '1',
            [ENV_VARS.NO_COLOR]: '0',
          },
          () => {
            const config = loadEnvConfig(ctx.logger);
            deepStrictEqual(config.workspace, '/home/workspace');
            deepStrictEqual(config.language, 'cpp');
            deepStrictEqual(config.preferences?.templateStyle, 'documented');
            deepStrictEqual(config.preferences?.verbosity, 'verbose');
            deepStrictEqual(config.preferences?.useColors, true);
          },
        );
      });

      it('should prioritize AT_VERBOSE over AT_QUIET when both are set', async () => {
        await withEnv(
          {
            [ENV_VARS.VERBOSE]: '1',
            [ENV_VARS.QUIET]: '1',
          },
          () => {
            const config = loadEnvConfig(ctx.logger);
            deepStrictEqual(config.preferences?.verbosity, 'verbose');
          },
        );
      });
    });

    describe('Edge cases', () => {
      it('should handle empty string values', async () => {
        await withEnv({ [ENV_VARS.WORKSPACE]: '' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.workspace, undefined);
        });
      });

      it('should handle whitespace-only values', async () => {
        await withEnv({ [ENV_VARS.WORKSPACE]: '   ' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.workspace, undefined);
        });
      });

      it('should ignore invalid boolean values', async () => {
        await withEnv({ [ENV_VARS.VERBOSE]: 'invalid' }, () => {
          const config = loadEnvConfig(ctx.logger);
          deepStrictEqual(config.preferences?.verbosity, undefined);
        });
      });
    });
  });

  describe('getEnvVarDocumentation', () => {
    it('should return documentation string', () => {
      const doc = getEnvVarDocumentation();
      ok(doc != null);
      deepStrictEqual(typeof doc, 'string');

      // Check that all env vars are documented
      for (const varName of Object.values(ENV_VARS)) {
        deepStrictEqual(doc.includes(varName), true, `Documentation should include ${varName}`);
      }
    });

    it('should mention supported languages', () => {
      const doc = getEnvVarDocumentation();
      deepStrictEqual(doc.includes(SUPPORTED_LANGUAGES.join(', ')), true);
    });

    it('should mention template styles', () => {
      const doc = getEnvVarDocumentation();
      deepStrictEqual(doc.includes('minimal'), true);
      deepStrictEqual(doc.includes('documented'), true);
      deepStrictEqual(doc.includes('comprehensive'), true);
    });

    it('should mention precedence', () => {
      const doc = getEnvVarDocumentation();
      deepStrictEqual(doc.includes('precedence'), true);
    });
  });
});
