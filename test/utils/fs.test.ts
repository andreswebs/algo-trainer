/**
 * Tests for file system utilities
 *
 * @module test/utils/fs
 */

import { afterEach, beforeEach, describe, it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FileSystemError } from '../../src/error.ts';
import { listDirectory } from '../../src/utils/fs.ts';
import { assertRejectsWith } from '../helpers/assert.ts';

// The commands list only the folder of custom problems, without its subdirectories.
describe('listDirectory', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'utils-fs-'));
    await mkdir(join(dir, 'sub'));
    await writeFile(join(dir, 'sub', 'b.txt'), 'b');
    await writeFile(join(dir, 'a.txt'), 'a');
    await writeFile(join(dir, '.hidden'), 'h');
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('lists entries with isDirectory as a boolean and skips hidden files', async () => {
    const entries = await listDirectory(dir);
    entries.sort((x, y) => x.name.localeCompare(y.name));
    deepStrictEqual(entries, [
      { name: 'a.txt', path: join(dir, 'a.txt'), isDirectory: false },
      { name: 'sub', path: join(dir, 'sub'), isDirectory: true },
    ]);
  });

  it('recurses into subdirectories and includes hidden files on request', async () => {
    const entries = await listDirectory(dir, { recursive: true, includeHidden: true });
    deepStrictEqual(entries.map((e) => e.name).sort(), ['.hidden', 'a.txt', 'b.txt', 'sub']);
  });

  it('wraps a missing directory in FileSystemError', async () => {
    await assertRejectsWith(
      () => listDirectory(join(dir, 'missing')),
      FileSystemError,
      'Failed to list directory',
    );
  });
});
