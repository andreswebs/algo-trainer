/**
 * XDG-compliant configuration path utilities
 *
 * Provides path resolution following XDG Base Directory Specification.
 *
 * @module config/paths
 */

import { getAppPaths, joinPath } from '../utils/fs.ts';

/**
 * Application name for configuration paths
 */
export const APP_NAME = 'algo-trainer';

/**
 * Get the directory holding the bundled data (templates and workspace files).
 *
 * Resolved relative to this module, so it must stay one directory below `src/`. In a compiled
 * binary every module reports `import.meta.dir` as the bundle root, where the build places the
 * `templates` and `workspace` assets.
 */
export function getDataRoot(): string {
  return Bun.isStandaloneExecutable ? import.meta.dir : joinPath(import.meta.dir, '..', 'data');
}

/** Get the directory holding the code generation templates */
export function getTemplatesDir(): string {
  return joinPath(getDataRoot(), 'templates');
}

/** Get the directory holding the files that are copied to a new workspace */
export function getWorkspaceDataDir(): string {
  return joinPath(getDataRoot(), 'workspace');
}

/** Get the directory holding the problems that the user added */
export function getCustomProblemsPath(): string {
  return joinPath(getConfigPaths().data, 'problems');
}

/**
 * Get all application-specific paths
 */
export function getConfigPaths(): {
  config: string;
  data: string;
  cache: string;
  state: string;
} {
  const paths = getAppPaths(APP_NAME);
  return {
    config: paths.config,
    data: paths.data,
    cache: paths.cache,
    state: paths.state,
  };
}

/**
 * Get specific configuration file paths
 */
export function getConfigFilePaths(): {
  main: string;
} {
  const paths = getConfigPaths();

  return {
    main: joinPath(paths.config, 'config.json'),
  };
}
