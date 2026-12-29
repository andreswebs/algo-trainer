/**
 * Configuration manager
 *
 * Handles reading, writing, and validating application configuration
 * following XDG Base Directory Specification.
 *
 * @module config/manager
 */

import {
  type Config,
  isSupportedLanguage,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
  type UserPreferences,
} from '../types/global.ts';
import { ConfigError, createErrorContext } from '../utils/errors.ts';
import { pathExists, readJsonFile, writeJsonFile } from '../utils/fs.ts';
import type { Logger } from '../utils/output.ts';
import { validateConfig, validateOrThrow } from '../utils/validation.ts';
import { type EnvConfig, loadEnvConfig } from './env.ts';
import { DEFAULT_CONFIG } from './types.ts';

/**
 * Overlay values on the defaults. Keys that the defaults do not have, such as a setting that an
 * older version wrote, are left out, so the next save removes them from the file.
 */
function overlayKnownKeys<T extends object>(defaults: T, values: Partial<T>): T {
  const known = Object.entries(values).filter(([key]) => Object.hasOwn(defaults, key));
  return { ...defaults, ...Object.fromEntries(known) };
}

/**
 * Configuration manager class
 */
export class ConfigManager {
  private config: Config | null = null;
  // Only the file layer is persisted; env overrides apply in memory on top of it.
  private fileConfig: Config | null = null;
  private envConfig: EnvConfig = {};

  /**
   * @param configPath - The configuration file, created on the first load when it is missing
   * @param logger - Receives messages about loading and saving
   */
  constructor(
    private readonly configPath: string,
    private readonly logger: Logger,
  ) {}

  /**
   * Load configuration from file
   *
   * Configuration is loaded with the following precedence (highest to lowest):
   * 1. Environment variables (AT_*)
   * 2. Configuration file
   * 3. Default values
   */
  async load(): Promise<Config> {
    try {
      // Start with defaults
      let mergedConfig: Config = { ...DEFAULT_CONFIG };

      // Check if config file exists and merge
      if (await pathExists(this.configPath)) {
        const configData = await readJsonFile<Config>(this.configPath);

        // `config set` and `config reset` load the file first, so only an edit can fix this.
        const language: unknown = configData?.language;
        if (language !== undefined && !isSupportedLanguage(language)) {
          throw new ConfigError(
            `Unsupported language "${language}" in ${this.configPath}. Edit "language" in that file. Supported values: ${SUPPORTED_LANGUAGES.join(', ')}`,
            createErrorContext('loadConfig', { path: this.configPath }),
          );
        }

        // Validate loaded config
        const validation = validateConfig(configData);
        if (!validation.valid) {
          throw new ConfigError(
            `Invalid configuration: ${validation.errors.join(', ')}`,
            createErrorContext('loadConfig', { path: this.configPath }),
          );
        }

        mergedConfig = {
          ...overlayKnownKeys(DEFAULT_CONFIG, configData),
          preferences: overlayKnownKeys(DEFAULT_CONFIG.preferences, configData.preferences ?? {}),
        };
        this.fileConfig = mergedConfig;
      } else {
        this.logger.info('No configuration found, creating default configuration');
        this.fileConfig = mergedConfig;
        await this.save();
      }

      this.envConfig = loadEnvConfig(this.logger);
      this.applyEnv();
      return this.getConfig();
    } catch (error) {
      if (error instanceof ConfigError) {
        throw error;
      }
      throw new ConfigError(
        `Failed to load configuration: ${String(error)}`,
        createErrorContext('loadConfig', {
          path: this.configPath,
          error: String(error),
        }),
      );
    }
  }

  /**
   * Recompute the effective configuration: file layer overlaid with env overrides
   */
  private applyEnv(): void {
    if (!this.fileConfig) return;
    this.config = {
      ...this.fileConfig,
      ...this.envConfig,
      preferences: {
        ...this.fileConfig.preferences,
        ...(this.envConfig.preferences || {}),
      },
    };
  }

  /**
   * Save the file layer of the configuration (without env overrides) to file
   */
  async save(): Promise<void> {
    if (!this.fileConfig) {
      throw new ConfigError(
        'No configuration to save',
        createErrorContext('saveConfig', { path: this.configPath }),
      );
    }

    try {
      validateOrThrow(this.fileConfig, validateConfig, 'configuration');

      await writeJsonFile(this.configPath, this.fileConfig, {
        ensureParents: true,
        overwrite: true,
        indent: 2,
      });

      this.logger.info('Configuration saved successfully');
    } catch (error) {
      if (error instanceof ConfigError) {
        throw error;
      }
      throw new ConfigError(
        `Failed to save configuration: ${String(error)}`,
        createErrorContext('saveConfig', {
          path: this.configPath,
          error: String(error),
        }),
      );
    }
  }

  /**
   * Get current configuration
   */
  getConfig(): Config {
    if (!this.config) {
      throw new ConfigError('Configuration not loaded', createErrorContext('getConfig'));
    }
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  async updateConfig(updates: Partial<Config>): Promise<void> {
    if (!this.fileConfig) {
      throw new ConfigError('Configuration not loaded', createErrorContext('updateConfig'));
    }

    const mergedPreferences = updates.preferences
      ? { ...this.fileConfig.preferences, ...updates.preferences }
      : this.fileConfig.preferences;

    this.fileConfig = {
      ...this.fileConfig,
      ...updates,
      preferences: mergedPreferences,
    };
    this.applyEnv();

    await this.save();
  }

  /**
   * Update user preferences
   */
  async updatePreferences(preferences: Partial<UserPreferences>): Promise<void> {
    if (!this.fileConfig) {
      throw new ConfigError('Configuration not loaded', createErrorContext('updatePreferences'));
    }

    this.fileConfig = {
      ...this.fileConfig,
      preferences: { ...this.fileConfig.preferences, ...preferences },
    };
    this.applyEnv();
    await this.save();
  }

  /**
   * Set default language
   */
  async setLanguage(language: SupportedLanguage): Promise<void> {
    await this.updateConfig({ language });
  }

  /**
   * Reset configuration to defaults
   */
  async reset(): Promise<void> {
    this.fileConfig = { ...DEFAULT_CONFIG };
    this.applyEnv();
    await this.save();
    this.logger.info('Configuration reset to defaults');
  }
}
