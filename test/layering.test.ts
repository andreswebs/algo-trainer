/**
 * The directories of `src/` are layers: a file imports only from its own layer and from the
 * layers listed here.
 */

import { test } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { join } from 'node:path';
import { readImports } from './helpers/imports.ts';

const ALLOWED: Record<string, readonly string[]> = {
  cli: ['context.ts', 'config', 'core', 'types', 'utils'],
  config: ['types', 'utils'],
  core: ['types', 'utils', 'data/problems.generated.ts'],
  utils: ['types'],
  types: [],
  'context.ts': ['config', 'types', 'utils'],
  'main.ts': ['cli', 'config', 'core', 'types', 'utils'],
};

test('a file in src/ imports only from its own layer and the layers below', async () => {
  const imports = await readImports(join(import.meta.dir, '..', 'src'));
  ok(imports.length > 100, `only ${imports.length} imports found`);

  const violations = imports.filter(({ from, to }) => {
    const layer = from.split('/')[0];
    const target = to.split('/')[0];
    const allowed = ALLOWED[layer] ?? [];
    return (
      target !== layer && to !== 'version.ts' && !allowed.includes(target) && !allowed.includes(to)
    );
  });

  deepStrictEqual(
    violations.map(({ from, to }) => `${from} -> ${to}`),
    [],
  );
});
