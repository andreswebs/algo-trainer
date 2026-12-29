/**
 * Line reader for standard input
 *
 * @module utils/input
 */

import { createInterface, type Interface } from 'node:readline';

/**
 * Reads standard input line by line.
 *
 * Use one reader per process: closing and recreating the interface per prompt drops buffered
 * piped lines.
 */
export class LineReader {
  private rl: Interface | undefined;
  private lines: AsyncIterator<string> | undefined;
  private ended = false;

  /**
   * Write a prompt to stderr and read one line from stdin
   *
   * @param message - The prompt to display
   * @returns The line without its terminator, or null when input has ended
   */
  async readLine(message: string): Promise<string | null> {
    process.stderr.write(message);
    if (this.ended) {
      return null;
    }
    if (!this.lines) {
      this.rl = createInterface({ input: process.stdin, terminal: false, crlfDelay: Infinity });
      this.lines = this.rl[Symbol.asyncIterator]();
    }
    const result = await this.lines.next();
    if (result.done) {
      this.ended = true;
      this.close();
      return null;
    }
    return result.value;
  }

  /**
   * Stop reading, so that an open interface does not keep the process alive
   */
  close(): void {
    this.rl?.close();
    this.rl = undefined;
    this.lines = undefined;
  }
}
