import { getEnvConfigPath, getEnvSeed } from '../../src/config/env.ts';
import { ConfigManager } from '../../src/config/manager.ts';
import { resolvePaths } from '../../src/config/paths.ts';
import type { Context } from '../../src/context.ts';
import { now } from '../../src/utils/clock.ts';
import { LineReader } from '../../src/utils/input.ts';
import { Logger } from '../../src/utils/output.ts';

/**
 * Build a context as `main` does, from the current environment. The configuration is not loaded.
 */
export function createTestContext(): Context {
  const paths = resolvePaths(getEnvConfigPath());
  const logger = new Logger();
  return {
    config: new ConfigManager(paths.configFile, logger),
    paths,
    logger,
    now,
    seed: getEnvSeed(),
    input: new LineReader(),
  };
}
