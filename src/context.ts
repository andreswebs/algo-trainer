/**
 * The values that `main` creates once and passes to every command
 *
 * @module context
 */

import type { ConfigManager } from './config/manager.ts';
import type { Paths } from './config/paths.ts';
import type { Clock } from './utils/clock.ts';
import type { LineReader } from './utils/input.ts';
import type { Logger } from './utils/output.ts';

export interface Context {
  /** The loaded configuration, and the way to change it */
  config: ConfigManager;
  /** Where the program reads and writes its own files */
  paths: Paths;
  /** Human-readable output */
  logger: Logger;
  /** The current time, which SOURCE_DATE_EPOCH fixes */
  now: Clock;
  /** Seed from AT_SEED for the random pick of `challenge` */
  seed: bigint | undefined;
  /** Standard input */
  input: LineReader;
}
