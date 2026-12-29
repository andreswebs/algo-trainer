/**
 * Tests for CLI prompts module
 *
 * @module test/cli/prompts
 */

import { describe, it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import {
  isInteractive,
  promptDifficulty,
  promptSelect,
  promptText,
} from '../../src/cli/prompts.ts';
import { createTestContext } from '../helpers/context.ts';

// No command passes a default value to these prompts.
describe.skipIf(isInteractive())('a prompt without a terminal returns the default value', () => {
  const { input } = createTestContext();

  it('of promptText', async () => {
    deepStrictEqual(await promptText(input, 'Prompt', { defaultValue: 'text' }), 'text');
  });

  it('of promptSelect', async () => {
    const selected = await promptSelect(input, 'Choose:', ['a', 'b'], { defaultValue: 'b' });
    deepStrictEqual(selected, 'b');
  });

  it('of promptDifficulty', async () => {
    deepStrictEqual(await promptDifficulty(input, 'medium'), 'medium');
  });
});

// A command reads one line at most, so no case shows the lines after it.
describe('readLine', () => {
  const script = join(import.meta.dir, '../fixtures', 'read-lines.ts');
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith('AT_')),
  );

  function readFiveLines(input: string): unknown {
    const { status, stdout } = spawnSync(process.execPath, [script], {
      input,
      env,
      encoding: 'utf8',
    });
    deepStrictEqual(status, 0);
    return JSON.parse(stdout);
  }

  it('returns each piped line, then null after end of input', () => {
    deepStrictEqual(readFiveLines('a\nb\nc\n'), ['a', 'b', 'c', null, null]);
  });

  it('returns null for every read on empty input', () => {
    deepStrictEqual(readFiveLines(''), [null, null, null, null, null]);
  });

  it('strips CRLF and returns an unterminated last line', () => {
    deepStrictEqual(readFiveLines('x\r\ny'), ['x', 'y', null, null, null]);
  });
});
