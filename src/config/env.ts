/**
 * Environment variable configuration support
 *
 * Handles loading configuration from environment variables with the AT_* prefix.
 * Environment variables take precedence over config file settings.
 *
 * @module config/env
 */

import {
  type Config,
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
  type UserPreferences,
} from '../types/global.ts';
import { getFixedTime, SOURCE_DATE_EPOCH } from '../utils/clock.ts';
import type { Logger } from '../utils/output.ts';
import { parseSeed, SEED_FORMAT } from '../utils/seed.ts';

/**
 * Environment configuration with partial preferences
 */
export interface EnvConfig extends Omit<Partial<Config>, 'preferences'> {
  preferences?: Partial<UserPreferences>;
}

/**
 * Environment variable names for Algo Trainer configuration
 */
// fallow-ignore-next-line unused-export -- test/config/env.test.ts, test/config/manager.test.ts
export const ENV_VARS = {
  /** Workspace directory path */
  WORKSPACE: 'AT_WORKSPACE',
  /** Default language (for example, cpp) */
  LANGUAGE: 'AT_LANGUAGE',
  /** Enable verbose output (1/0, true/false) */
  VERBOSE: 'AT_VERBOSE',
  /** Enable quiet mode (1/0, true/false) */
  QUIET: 'AT_QUIET',
  /** Disable colors (1/0, true/false) */
  NO_COLOR: 'AT_NO_COLOR',
  /** Disable emoji (1/0, true/false) */
  NO_EMOJI: 'AT_NO_EMOJI',
  /** Custom config file path */
  CONFIG_PATH: 'AT_CONFIG_PATH',
  /** Template style (minimal, documented, comprehensive) */
  TEMPLATE_STYLE: 'AT_TEMPLATE_STYLE',
  /** Seed for the random pick of `challenge` */
  SEED: 'AT_SEED',
} as const;

/**
 * Supported template styles
 */
const SUPPORTED_TEMPLATE_STYLES: readonly UserPreferences['templateStyle'][] = [
  'minimal',
  'documented',
  'comprehensive',
] as const;

/**
 * Parse a boolean environment variable value
 *
 * Accepts: '1', 'true', 'yes', 'on' (case-insensitive) as true
 * Accepts: '0', 'false', 'no', 'off' (case-insensitive) as false
 *
 * @param value - Environment variable value
 * @returns Parsed boolean, or undefined if invalid/missing
 */
function parseBooleanEnv(value: string | undefined): boolean | undefined {
  if (!value) return undefined;

  const normalized = value.trim().toLowerCase();

  if (['1', 'true', 'yes', 'on'].includes(normalized)) {
    return true;
  }

  if (['0', 'false', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return undefined;
}

/**
 * Validate and normalize a language value
 *
 * @param value - Language string
 * @returns Validated SupportedLanguage, or undefined if invalid
 */
function validateLanguage(value: string | undefined): SupportedLanguage | undefined {
  if (!value) return undefined;

  const normalized = value.trim().toLowerCase();
  return isSupportedLanguage(normalized) ? normalized : undefined;
}

/**
 * Validate and normalize a template style value
 *
 * @param value - Template style string
 * @returns Validated template style, or undefined if invalid
 */
function validateTemplateStyle(
  value: string | undefined,
): UserPreferences['templateStyle'] | undefined {
  if (!value) return undefined;

  const normalized = value.trim().toLowerCase();
  return SUPPORTED_TEMPLATE_STYLES.includes(normalized as UserPreferences['templateStyle'])
    ? (normalized as UserPreferences['templateStyle'])
    : undefined;
}

/**
 * Load configuration from environment variables
 *
 * Reads AT_* environment variables and returns a partial config object
 * containing only the values that are set and valid. Invalid values are
 * ignored with a warning.
 *
 * @param logger - Receives the warnings
 * @returns Partial configuration from environment variables
 */
export function loadEnvConfig(logger: Logger): EnvConfig {
  const envConfig: EnvConfig = {};
  const preferences: Partial<UserPreferences> = {};

  // Workspace directory
  const workspace = getEnvWorkspace();
  if (workspace) {
    envConfig.workspace = workspace;
  }

  // Default language
  const language = validateLanguage(process.env[ENV_VARS.LANGUAGE]);
  if (language) {
    envConfig.language = language;
  } else if (process.env[ENV_VARS.LANGUAGE]?.trim()) {
    logger.warn(
      `Warning: Invalid ${ENV_VARS.LANGUAGE} value. Supported: ${SUPPORTED_LANGUAGES.join(', ')}`,
    );
  }

  // Template style
  const templateStyle = validateTemplateStyle(process.env[ENV_VARS.TEMPLATE_STYLE]);
  if (templateStyle) {
    preferences.templateStyle = templateStyle;
  } else if (process.env[ENV_VARS.TEMPLATE_STYLE]?.trim()) {
    logger.warn(
      `Warning: Invalid ${ENV_VARS.TEMPLATE_STYLE} value. Supported: ${SUPPORTED_TEMPLATE_STYLES.join(
        ', ',
      )}`,
    );
  }

  // Verbosity (mutually exclusive with quiet)
  const verbose = parseBooleanEnv(process.env[ENV_VARS.VERBOSE]);
  const quiet = parseBooleanEnv(process.env[ENV_VARS.QUIET]);

  if (verbose !== undefined && quiet !== undefined && verbose && quiet) {
    logger.warn(
      `Warning: Both ${ENV_VARS.VERBOSE} and ${ENV_VARS.QUIET} are set. Using ${ENV_VARS.VERBOSE}.`,
    );
  }

  if (verbose !== undefined) {
    preferences.verbosity = verbose ? 'verbose' : 'normal';
  } else if (quiet !== undefined) {
    preferences.verbosity = quiet ? 'quiet' : 'normal';
  }

  // Color output
  const noColor = parseBooleanEnv(process.env[ENV_VARS.NO_COLOR]);
  if (noColor !== undefined) {
    preferences.useColors = !noColor;
  }

  // Emoji output
  const noEmoji = parseBooleanEnv(process.env[ENV_VARS.NO_EMOJI]);
  if (noEmoji !== undefined) {
    preferences.useEmoji = !noEmoji;
  }

  // Add preferences if any were set
  if (Object.keys(preferences).length > 0) {
    envConfig.preferences = preferences;
  }

  return envConfig;
}

/**
 * Get the workspace directory from the environment
 *
 * @returns The directory if set, undefined otherwise
 */
export function getEnvWorkspace(): string | undefined {
  return process.env[ENV_VARS.WORKSPACE]?.trim() || undefined;
}

/**
 * Get custom config path from environment
 *
 * @returns Custom config file path if set, undefined otherwise
 */
export function getEnvConfigPath(): string | undefined {
  const configPath = process.env[ENV_VARS.CONFIG_PATH];
  return configPath?.trim() || undefined;
}

/**
 * Get the seed for the random pick from the environment
 *
 * @throws Error if the value is not a seed
 */
export function getEnvSeed(): bigint | undefined {
  const text = process.env[ENV_VARS.SEED]?.trim();
  if (!text) {
    return undefined;
  }
  const seed = parseSeed(text);
  if (seed === undefined) {
    throw new Error(`Invalid ${ENV_VARS.SEED}: "${text}"\n${SEED_FORMAT}`);
  }
  return seed;
}

/**
 * Get all environment variable documentation
 *
 * Returns a formatted string describing all supported environment variables
 * for use in help text and documentation.
 *
 * @returns Documentation string
 */
export function getEnvVarDocumentation(): string {
  return `
ENVIRONMENT VARIABLES:
    ${ENV_VARS.WORKSPACE}         Workspace directory path
    ${ENV_VARS.LANGUAGE}          Default language (${SUPPORTED_LANGUAGES.join(', ')})
    ${ENV_VARS.VERBOSE}           Enable verbose output (1/0, true/false)
    ${ENV_VARS.QUIET}             Enable quiet mode (1/0, true/false)
    ${ENV_VARS.NO_COLOR}          Disable colored output (1/0, true/false)
    ${ENV_VARS.NO_EMOJI}          Disable emoji in output (1/0, true/false)
    ${ENV_VARS.CONFIG_PATH}       Custom config file path
    ${ENV_VARS.TEMPLATE_STYLE}    Template style (${SUPPORTED_TEMPLATE_STYLES.join(', ')})
    ${ENV_VARS.SEED}              Seed for the random pick of challenge (non-negative integer)
    ${SOURCE_DATE_EPOCH}    Fixed current time, in seconds since 1970-01-01 UTC

Note: Environment variables take precedence over configuration file settings.
`.trim();
}

/**
 * Validate environment variables and throw error if invalid
 *
 * This function should be called early in the CLI to ensure invalid
 * environment variables cause the program to exit with USAGE_ERROR.
 *
 * @throws Error if any environment variable has an invalid value
 */
export function validateEnvironmentVariables(): void {
  // Validate language
  const language = process.env[ENV_VARS.LANGUAGE];
  if (language?.trim()) {
    const validated = validateLanguage(language);
    if (!validated) {
      throw new Error(
        `Invalid ${ENV_VARS.LANGUAGE}: "${language}"\nSupported languages: ${SUPPORTED_LANGUAGES.join(
          ', ',
        )}`,
      );
    }
  }

  // Validate template style
  const templateStyle = process.env[ENV_VARS.TEMPLATE_STYLE];
  if (templateStyle?.trim()) {
    const validated = validateTemplateStyle(templateStyle);
    if (!validated) {
      throw new Error(
        `Invalid ${ENV_VARS.TEMPLATE_STYLE}: "${templateStyle}"\nSupported styles: ${SUPPORTED_TEMPLATE_STYLES.join(
          ', ',
        )}`,
      );
    }
  }

  getFixedTime();

  getEnvSeed();

  // Validate boolean env vars (verbose, quiet, no_color, no_emoji)
  const boolEnvVars = [ENV_VARS.VERBOSE, ENV_VARS.QUIET, ENV_VARS.NO_COLOR, ENV_VARS.NO_EMOJI];

  for (const envVar of boolEnvVars) {
    const value = process.env[envVar];
    if (value?.trim()) {
      const parsed = parseBooleanEnv(value);
      if (parsed === undefined) {
        throw new Error(
          `Invalid ${envVar}: "${value}"\nSupported values: 1, 0, true, false, yes, no`,
        );
      }
    }
  }
}
