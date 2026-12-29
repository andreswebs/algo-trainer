/**
 * Tests for output utilities and Logger class
 *
 * @module test/utils/output
 */

import { afterEach, beforeEach, describe, it } from 'bun:test';
import { deepStrictEqual, ok } from 'node:assert/strict';
import { Logger } from '../../src/utils/output.ts';

// Helper to capture console.error output
class ConsoleErrorCapture {
  private original: typeof console.error;
  public captured: string[] = [];

  constructor() {
    this.original = console.error;
  }

  start(): void {
    this.captured = [];
    console.error = (...args: unknown[]): void => {
      this.captured.push(args.map((arg) => String(arg)).join(' '));
    };
  }

  stop(): void {
    console.error = this.original;
  }

  getOutput(): string {
    return this.captured.join('\n');
  }

  getLines(): string[] {
    return this.captured;
  }
}

// The commands do not use these methods or arguments.
describe('Logger class', () => {
  let logger: Logger;
  let capture: ConsoleErrorCapture;

  beforeEach(() => {
    capture = new ConsoleErrorCapture();
    capture.start();
    logger = new Logger();
  });

  afterEach(() => {
    capture.stop();
  });

  describe('core logging methods', () => {
    it('should log error objects', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'normal' });
      const error = new Error('Test error object');
      logger.errorObject(error);
      ok(capture.getOutput().includes('Test error object'));
    });

    it('should include stack trace in verbose mode', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'verbose' });
      const error = new Error('Test error with stack');
      logger.errorObject(error);
      const output = capture.getOutput();
      ok(output.includes('Test error with stack'));
      ok(output.includes('at ')); // Stack trace line
    });

    it('should not include stack trace in normal mode', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'normal' });
      const error = new Error('Test error without stack');
      logger.errorObject(error);
      const output = capture.getOutput();
      ok(output.includes('Test error without stack'));
      deepStrictEqual(output.includes('at '), false);
    });

    it('should log debug messages in verbose mode', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'verbose' });
      logger.debug('Test debug');
      ok(capture.getOutput().includes('🐛'));
      ok(capture.getOutput().includes('Test debug'));
    });

    it('should suppress debug messages in normal mode', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'normal' });
      logger.debug('Test debug');
      deepStrictEqual(capture.getOutput(), '');
    });

    it('should suppress debug messages in quiet mode', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'quiet' });
      logger.debug('Test debug');
      deepStrictEqual(capture.getOutput(), '');
    });

    it('should log progress messages in normal mode', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'normal' });
      logger.progress('Test progress');
      ok(capture.getOutput().includes('🔄'));
      ok(capture.getOutput().includes('Test progress'));
    });

    it('should suppress progress messages in quiet mode', () => {
      logger.setOptions({ useEmoji: true, useColors: false, verbosity: 'quiet' });
      logger.progress('Test progress');
      deepStrictEqual(capture.getOutput(), '');
    });
  });

  describe('plain output methods', () => {
    it('should log multiple arguments', () => {
      logger.setOptions({ useColors: false });
      logger.log('Message', 123, true);
      deepStrictEqual(capture.getOutput(), 'Message 123 true');
    });

    it('should log objects as JSON', () => {
      logger.setOptions({ useColors: false });
      logger.log({ key: 'value' });
      ok(capture.getOutput().includes('"key"'));
      ok(capture.getOutput().includes('"value"'));
    });
  });

  describe('display formatting methods', () => {
    beforeEach(() => {
      logger.setOptions({ useColors: false });
    });

    it('should format key-value pairs with custom width', () => {
      logger.keyValue('lang', 'ts', 10);
      const output = capture.getOutput();
      ok(output.includes('lang:'));
      ok(output.includes('ts'));
    });

    it('should output section headers with indent', () => {
      logger.section('Indented', 2);
      deepStrictEqual(capture.getOutput(), '  Indented:');
    });

    it('should output separator lines with custom character', () => {
      logger.separator(5, '=');
      deepStrictEqual(capture.getOutput(), '=====');
    });

    it('should output titled boxes', () => {
      logger.box('Title', 'Content line 1\nContent line 2');
      const lines = capture.getLines();
      deepStrictEqual(lines.length >= 5, true); // At least: sep, title, sep, content1, content2, sep
      ok(lines.join('\n').includes('TITLE'));
      ok(lines.join('\n').includes('Content line 1'));
      ok(lines.join('\n').includes('Content line 2'));
    });

    it('should output empty tables gracefully', () => {
      logger.table([], {
        columns: [{ key: 'name', label: 'Name' }],
      });
      deepStrictEqual(capture.getOutput(), '');
    });
  });

  describe('grouping methods', () => {
    beforeEach(() => {
      logger.setOptions({ useColors: false });
    });

    it('should support nested groups', () => {
      logger.group('Outer');
      logger.log('Level 1');
      logger.group('Inner');
      logger.log('Level 2');
      logger.groupEnd();
      logger.log('Back to level 1');
      logger.groupEnd();

      const lines = capture.getLines();
      deepStrictEqual(lines[0], 'Outer');
      deepStrictEqual(lines[1], '  Level 1');
      deepStrictEqual(lines[2], '  Inner');
      deepStrictEqual(lines[3], '    Level 2'); // Double indented
      deepStrictEqual(lines[4], '  Back to level 1');
    });

    it('should support groups without labels', () => {
      logger.log('Before');
      logger.group();
      logger.log('Indented');
      logger.groupEnd();
      logger.log('After');

      const lines = capture.getLines();
      deepStrictEqual(lines[0], 'Before');
      deepStrictEqual(lines[1], '  Indented');
      deepStrictEqual(lines[2], 'After');
    });

    it('should handle extra groupEnd calls gracefully', () => {
      logger.group();
      logger.log('Inside');
      logger.groupEnd();
      logger.groupEnd(); // Extra call
      logger.log('After');

      const lines = capture.getLines();
      deepStrictEqual(lines[0], '  Inside');
      deepStrictEqual(lines[1], 'After');
    });
  });
});
