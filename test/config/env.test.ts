import { afterEach, describe, it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { ENV_VARS, loadEnvConfig } from '../../src/config/env.ts';
import { createTestContext } from '../helpers/context.ts';

// The program rejects an invalid value before it loads the configuration, so no run shows this.
describe('loadEnvConfig ignores an invalid value', () => {
  const names = [ENV_VARS.LANGUAGE, ENV_VARS.TEMPLATE_STYLE, ENV_VARS.VERBOSE];

  afterEach(() => {
    for (const name of names) {
      delete process.env[name];
    }
  });

  for (const name of names) {
    it(`of ${name}`, () => {
      process.env[name] = 'invalid';
      deepStrictEqual(loadEnvConfig(createTestContext().logger), {});
    });
  }
});
