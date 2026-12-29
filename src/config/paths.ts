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
 * Resolved relative to this module, so it must stay two directories below the root of the
 * repository. In a compiled binary every module reports `import.meta.dir` as the bundle root,
 * where the build places the `templates` and `workspace` assets.
 */
export function getDataRoot(): string {
  return Bun.isStandaloneExecutable
    ? import.meta.dir
    : joinPath(import.meta.dir, '..', '..', 'data');
}

/**
 * Where the program reads and writes its own files
 */
export interface Paths {
  /** The configuration file */
  configFile: string;
  /** Problems that the user added */
  customProblemsDir: string;
  /** Code generation templates */
  templatesDir: string;
  /** Files that are copied to a new workspace */
  workspaceDataDir: string;
}

/**
 * Resolve the paths of the program's own files
 *
 * @param configFile - Configuration file to use instead of the default one
 */
export function resolvePaths(configFile?: string): Paths {
  const app = getAppPaths(APP_NAME);
  const dataRoot = getDataRoot();
  return {
    configFile: configFile ?? joinPath(app.config, 'config.json'),
    customProblemsDir: joinPath(app.data, 'problems'),
    templatesDir: joinPath(dataRoot, 'templates'),
    workspaceDataDir: joinPath(dataRoot, 'workspace'),
  };
}
