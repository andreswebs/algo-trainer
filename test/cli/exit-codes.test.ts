import { describe, it } from 'bun:test';
import { deepStrictEqual } from 'node:assert/strict';
import { ExitCode, getExitCodeForError } from '../../src/cli/exit-codes.ts';
import { CommandError, FileSystemError, ValidationError } from '../../src/error.ts';

// The commands turn these errors into others or into a result, so no case reaches these mappings.
describe('exit code of an error that no command lets through', () => {
  const mappings: [string, unknown, number][] = [
    ['a ValidationError', new ValidationError('Invalid input'), ExitCode.USAGE_ERROR],
    ['a CommandError', new CommandError('Invalid command'), ExitCode.USAGE_ERROR],
    ['a FileSystemError', new FileSystemError('File not found'), ExitCode.GENERAL_ERROR],
    [
      'a FileSystemError about permission',
      new FileSystemError('Permission denied: /root/file.txt'),
      ExitCode.PERMISSION_ERROR,
    ],
    ['another error', new Error('Unknown error'), ExitCode.GENERAL_ERROR],
    ['a string', 'Some error string', ExitCode.GENERAL_ERROR],
    ['null', null, ExitCode.GENERAL_ERROR],
    ['undefined', undefined, ExitCode.GENERAL_ERROR],
  ];

  for (const [name, error, exitCode] of mappings) {
    it(`is ${exitCode} for ${name}`, () => {
      deepStrictEqual(getExitCodeForError(error), exitCode);
    });
  }
});
