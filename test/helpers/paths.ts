import { resolvePaths } from '../../src/config/paths.ts';

const paths = resolvePaths();

export const TEMPLATES_DIR = paths.templatesDir;
export const WORKSPACE_DATA_DIR = paths.workspaceDataDir;
