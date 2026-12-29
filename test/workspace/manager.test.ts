import { test } from 'bun:test';
import { ValidationError } from '../../src/error.ts';
import { isWorkspaceInitialized } from '../../src/workspace/manager.ts';
import { assertRejectsWith } from '../helpers/assert.ts';

// The commands replace an empty workspace with the current directory before this check.
test('isWorkspaceInitialized rejects an empty root', async () => {
  await assertRejectsWith(() => isWorkspaceInitialized(''), ValidationError, 'cannot be empty');
});
