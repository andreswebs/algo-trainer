/**
 * The directories of `src/` are layers: a file imports only from its own layer and from the
 * layers listed here. The list has no cycle, so that each directory can become a Rust module that
 * depends only on others already ported.
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { join } from 'node:path';
import { readImports } from './helpers/imports.ts';

const ALLOWED: Record<string, readonly string[]> = {
  'main.ts': ['cli'],
  cli: ['context.ts', 'config', 'language', 'problem', 'runner', 'types', 'utils', 'workspace'],
  'context.ts': ['config', 'utils'],
  config: ['types', 'utils'],
  workspace: ['language', 'template', 'types', 'utils'],
  template: ['language', 'types', 'utils'],
  runner: ['language', 'types'],
  language: ['types', 'utils'],
  problem: ['types', 'utils', 'data/problems.generated.ts'],
  utils: ['types'],
  types: [],
  'error.ts': ['utils'],
};

const ALLOWED_EVERYWHERE = ['error.ts', 'version.ts'];

test('a file in src/ imports only from its own layer and the layers below', async () => {
  const imports = await readImports(join(import.meta.dir, '..', 'src'));
  ok(imports.length > 100, `only ${imports.length} imports found`);

  const violations = imports.filter(({ from, to }) => {
    const layer = from.split('/')[0];
    const target = to.split('/')[0];
    const allowed = ALLOWED[layer] ?? [];
    return (
      target !== layer &&
      !ALLOWED_EVERYWHERE.includes(to) &&
      !allowed.includes(target) &&
      !allowed.includes(to)
    );
  });

  deepStrictEqual(
    violations.map(({ from, to }) => `${from} -> ${to}`),
    [],
  );
});
